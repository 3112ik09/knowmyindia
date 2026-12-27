"use client";
// The dance game: come in, join, and clap the circle full. It knows nothing about one dance: that is in lib/dance/dances.ts and in the Stage.
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import type { Dance } from "@/lib/dance/dances";
import { clapHits, Groove, hitsFor, joinHits, lastHits } from "@/lib/dance/music";
import { Beats, Circle, Cues, CALL_AGAIN, OFFER_SKIP, reply, RESTS } from "@/lib/dance/rhythm";
import Frame from "../../place/visit/Frame";
import Nudge from "../../place/visit/Nudge";
import type { Opened } from "../../place/visit/open";
import { useVisit } from "../../place/visit/useVisit";
import { Band } from "./sounds";
import type { Phase, StageProps } from "./types";
import "./dance.css";

/** How lively the dancers are in each moment. While the visitor claps, it grows with the circle. */
const LIVELY: Record<Exclude<Phase, "dance">, number> = { waiting: 0, arrive: 0.15, invite: 0.2, watching: 0.35, finale: 1, full: 0.8, done: 0.25 };
/** Beats of the whirl, before the last one. */
const WHIRL = 8;
const now = () => performance.now();

export default function Game({ dance, Stage, opened }: { dance: Dance; Stage: ComponentType<StageProps>; opened: Opened }) {
  const { kit, facts, mapUrl, world, mock } = opened, { guide, words: all } = kit, ui = all[dance.id].ui, common = all.common, { song } = dance;
  const [cues] = useState(() => new Cues()), [band] = useState(() => new Band(song)), [groove] = useState(() => new Groove(song)), [beats] = useState(() => new Beats());
  const circle = useRef<Circle>(null), [seen, setSeen] = useState({ joined: dance.start, step: 0, claps: 0 });
  const people = () => (circle.current ??= new Circle(dance));
  const [resting, setResting] = useState(false), [stuck, setStuck] = useState(false);
  /** `since`: when the visitor joined. `early`: claps before they were asked. `over`: the circle is full. `asked`: the guide has called them again in this silence. */
  const game = useRef({ since: 0, early: 0, over: false, asked: false }), timers = useRef(new Set<ReturnType<typeof setTimeout>>()), hands = useRef<HTMLButtonElement>(null);
  const later = (ms: number, what: () => void) => { const t = setTimeout(() => { timers.current.delete(t); what(); }, Math.max(0, ms)); timers.current.add(t); };

  const visit = useVisit({
    place: dance.id, kit, first: "arrive" as Phase,
    says: { arrive: "welcome", invite: "invite", watching: "watching", dance: "along", full: "full" },
    next: { arrive: "invite", full: "done" },
    repeats: (p) => p === "invite",
    // Before the dance a clap and words both count. In the dance every sharp sound is a clap.
    want: (p) => (p === "dance" ? "beat" : p === "finale" ? "nothing" : p === "full" ? "talk" : "clap"),
    onClap: () => clap("mic"), onBeat: () => clap("mic"),
    onWords: (words) => {
      const p = visit.phaseNow.current as Phase, said = ["arrive", "invite", "watching"].includes(p) ? reply(words, ui.join, ui.justWatch) : null;
      if (said === "join") join(); else if (said === "watch" && p !== "watching") watch(); else return false;
      return true;
    },
  });
  const { phase, go, voice: v } = visit, listening = v.mic === "on" || v.mic === "asking";

  function join() { v.unlock(); band.wake(); void go("dance"); }
  function watch() { v.closeMic(); v.unlock(); void go("watching"); } // without the microphone they can hear the music

  /** One clap of the visitor. Everything that shows or sounds because of it starts here, at once. */
  function clap(from: "touch" | "mic", where?: { x: number; y: number }) {
    const at = now(), p = visit.phaseNow.current as Phase, g = game.current, c = people();
    if (p === "waiting" || p === "done" || !beats.take(at, from)) return;
    if (from === "touch") { band.wake(); v.unlock(); }
    cues.send("clap", at, where);
    band.play(clapHits(song, listening ? "soft" : "full", c.claps), 0, true);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) hands.current?.animate([{ transform: "scale(.94)" }, { transform: "scale(1)" }], { duration: 160 });
    if (p === "arrive" || p === "invite" || p === "watching") {
      // Whoever claps has joined. But someone who is typing or asking is not carried away, and one clap during the welcome may be an accident.
      if (visit.text.trim() || visit.status || (p === "arrive" && ++g.early < 2)) return;
      void go("dance");
    } else if (p !== "dance") return;
    if (g.over) return;
    const come = c.clap(at);
    if (come) { cues.send("join", at); for (let i = 1; i < come; i++) later(i * 180, () => cues.send("join", now())); band.play(joinHits(song, listening ? "soft" : "full"), 0, true); }
    show(); setResting(false); setStuck(false); g.asked = false;
    if (c.full) { g.over = true; later(950, () => void go("finale")); }
  }
  function show() { const c = people(); setSeen({ joined: c.joined, step: c.step, claps: c.claps }); }

  /** Goes on without claps. Whoever has not come yet comes now. */
  function skip() {
    const g = game.current, c = people();
    if (g.over) return;
    g.over = true; setStuck(false);
    let i = 0; for (; !c.full; i++) { c.come(); later(i * 110, () => { cues.send("join", now()); }); }
    show(); later(i * 110 + 750, () => void go("finale"));
  }
  function again() {
    timers.current.forEach(clearTimeout); timers.current.clear();
    circle.current = new Circle(dance); cues.send("clear", now()); show(); visit.again();
  }

  // What the clock below needs to know now.
  const talking = v.state !== "quiet", latest = useRef({ go, people, listening, talking, say: visit.say });
  useEffect(() => { latest.current = { go, people, listening, talking, say: visit.say }; });

  // The clock: it plans the music a little ahead, and notices when nobody claps.
  useEffect(() => {
    const began = now(), g = game.current; let ends = 0;
    setResting(false); setStuck(false);
    if (phase === "arrive") Object.assign(g, { early: 0, over: false, asked: false });
    if (phase === "waiting") groove.stop();
    else if (phase === "finale") { if (!groove.on) groove.start(began + 100); groove.finish(WHIRL); cues.send("whirl", began); }
    else if (!groove.on) groove.start(began + 120);
    if (phase === "dance") g.since = began;
    cues.cheer = phase === "finale" || phase === "full";
    const tick = () => {
      const t = now(), { people, listening, talking, go, say } = latest.current, c = people(), quiet = t - Math.max(g.since, c.last);
      const idle = phase === "dance" && quiet > RESTS;
      cues.lively = phase !== "dance" ? LIVELY[phase] : idle ? 0.12 : 0.25 + c.filled * 0.6;
      if (phase === "dance" && !g.over) { setResting(idle); if (quiet > OFFER_SKIP) setStuck(true); if (quiet > CALL_AGAIN && !g.asked && !talking) { g.asked = true; say("along"); } }
      if (phase !== "finale") groove.change(phase === "dance" ? c.step : phase === "full" ? 1 : 0);
      // With the microphone on the app hears itself. While it listens for words there is no music at all, and while it listens for claps only the soft one.
      const mood = phase === "waiting" ? null : !listening || phase === "finale" ? "full" : phase === "dance" ? "soft" : null;
      const level = phase === "done" ? Math.max(0, 0.4 - (t - began) / 16000) : (phase === "arrive" || phase === "invite" ? 0.7 : 1) * (talking ? 0.35 : 1) * (idle ? 0.45 : 1);
      band.set(mood, Math.round(level * 50) / 50);
      if (phase === "done" && level <= 0) band.set(null, 0);
      const heard = band.delay;
      for (const b of groove.due(t, t + 170)) {
        cues.beats.push({ ...b, at: b.at + heard });
        band.play(b.last ? lastHits(song) : hitsFor(song, b.step, b.n, mood ?? "full", 1 + Math.floor(c.joined / 2.5)), b.at - t);
        if (b.last) { cues.send("hold", b.at + heard); ends = b.at + heard + 1300; }
      }
      // Whoever hardly clapped did not fill the circle, so nobody tells them so.
      if (ends && t > ends) { ends = 0; void go(c.claps >= 4 ? "full" : "done"); }
    };
    tick(); const clock = setInterval(tick, 50);
    return () => clearInterval(clock);
  }, [phase, song, groove, band, cues]);

  // The full music dies away before the microphone counts, and it is closed for the big finish, so that can be loud.
  useEffect(() => { if (listening) beats.deafUntil(now() + 500); }, [listening, beats]);
  const { closeMic } = v; useEffect(() => { if (phase === "finale") closeMic(); }, [phase, closeMic]);
  useEffect(() => { band.setMuted(v.muted); }, [band, v.muted]);
  useEffect(() => {
    const mine = timers.current, wake = () => band.wake(), hide = () => { if (document.hidden) band.sleep(); else band.back(); };
    window.addEventListener("click", wake); document.addEventListener("visibilitychange", hide); // a phone may let sound start only in a tap
    if (navigator.userActivation?.hasBeenActive) band.wake();
    return () => { window.removeEventListener("click", wake); document.removeEventListener("visibilitychange", hide); mine.forEach(clearTimeout); band.close(); };
  }, [band]);

  // Lines and buttons differ in length. The words keep the most room they have needed since the start, so the picture never jumps while people dance.
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const talk = page.current?.querySelector<HTMLElement>(".talk"); if (!talk) return;
    const fit = () => { if (phase === "waiting" || phase === "done") talk.style.minHeight = ""; else talk.style.minHeight = `${Math.ceil(talk.getBoundingClientRect().height)}px`; };
    const turned = () => { talk.style.minHeight = ""; fit(); };
    fit(); window.addEventListener("resize", turned);
    return () => window.removeEventListener("resize", turned);
  }, [phase]);

  // A clap counts when the finger comes down, not when it leaves. A click without a finger or a key comes from a screen reader.
  const pressed = useRef(-9999);
  const press = {
    onPointerDown: (e: { button: number }) => { if (e.button) return; pressed.current = now(); clap("touch"); },
    onPointerUp: () => { pressed.current = now(); },
    onKeyDown: (e: KeyboardEvent) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) { pressed.current = now(); clap("touch"); } },
    onClick: () => { if (now() - pressed.current > 900) clap("touch"); },
  };

  const playing = phase === "dance" || phase === "finale", line = playing && visit.line && seen.claps > 0 && v.state !== "speaking" ? { ...visit.line, text: ui.keepOn } : visit.line;
  return (
    <div ref={page} className="dance" data-playing={playing}>
      <Frame visit={{ ...visit, line, again }} kit={kit} begin={ui.begin} mapUrl={mapUrl} world={world} mock={mock} facts={facts}
        words={{ ...ui, mic: playing || (visit.off && visit.hears) ? ui.micClap : undefined }} who={guide.name}
        scene={<Stage who={guide.theme} phase={phase} talking={visit.speaker === "guide"} label={`${ui.title}. ${ui.where}`} cues={cues} names={ui} start={dance.start} joined={seen.joined} all={dance.full} step={phase === "finale" || phase === "full" ? 3 : seen.step}
          onTap={(at) => clap("touch", at)} />}
        actions={<>
          {phase === "arrive" && <button onClick={() => { v.unlock(); void go("invite"); }}>{common.skip}</button>}
          {(phase === "invite" || phase === "watching") && <Nudge key="join" on={phase === "invite" && visit.yourTurn && !visit.text}><button className="go dance-main" onClick={join}>{ui.join}</button></Nudge>}
          {phase === "invite" && <button onClick={watch}>{ui.justWatch}</button>}
          {playing && <Nudge key="clap" on={phase === "dance" && (!seen.claps || resting)}><button ref={hands} className="go dance-main dance-clap" {...press}>{ui.clap}</button></Nudge>}
          {phase === "dance" && stuck && <button className="dance-skip" onClick={skip}>{common.skip}</button>}
          {(phase === "watching" || phase === "full") && <button onClick={() => { v.unlock(); void go("done"); }}>{common.finish}</button>}
        </>} />
    </div>
  );
}
