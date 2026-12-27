"use client";
// The dance game: watch, follow, faster, you lead. It knows nothing about one dance: that is in lib/dance/dances.ts and in the Stage.
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import type { Dance } from "@/lib/dance/dances";
import { Beats, Cues, energy, example, FIRST_LATE, KEEPS_GOING, lateAfter, ledFor, OFFER_SKIP, SHOW_AGAIN } from "@/lib/dance/rhythm";
import Frame from "../../place/visit/Frame";
import Nudge from "../../place/visit/Nudge";
import type { Opened } from "../../place/visit/open";
import { useVisit } from "../../place/visit/useVisit";
import { Drum } from "./sounds";
import type { Phase, StageProps } from "./types";
import "./dance.css";

/** Moments with the big button. The first two also take questions. */
const PLAYING: Phase[] = ["watch", "turn", "next", "lead", "leading", "finale", "win"];
const now = () => performance.now();

export default function Game({ dance, Stage, opened }: { dance: Dance; Stage: ComponentType<StageProps>; opened: Opened }) {
  const { kit, facts, mapUrl, world, mock } = opened, { guide, words: all } = kit, ui = all[dance.id].ui;
  const most = dance.start + dance.beats * dance.rounds.length;
  const [cues] = useState(() => new Cues()), [drum] = useState(() => new Drum()), [beats] = useState(() => new Beats());
  const [lit, setLit] = useState(0), [joined, setJoined] = useState(dance.start);
  const [late, setLate] = useState(false), [stuck, setStuck] = useState(false);
  /** This round's beats, or all of them while leading. `began`: when it became the visitor's turn. */
  const play = useRef({ round: 0, times: [] as number[], began: 0, shown: false, over: false, joined: dance.start, stumbled: 0 });
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const visit = useVisit({
    place: dance.id, kit, first: "arrive" as Phase, asks: "ask", praise: "yes",
    says: { arrive: "arrive", job: "job", next: "next", lead: "lead", win: "win", ask: "ask" },
    next: { arrive: "job", job: "watch", next: "watch", lead: "leading", win: "ask" },
    // Between the rounds people go on clapping. That must not be taken for speech.
    want: (p) => (p === "turn" || p === "leading" ? "beat" : p === "arrive" || p === "job" || p === "ask" ? "talk" : "nothing"),
    onBeat: () => beat("mic"),
  });
  const { phase, go, voice: v } = visit;

  const later = (ms: number, what: () => void) => { const t = setTimeout(() => { timers.current.delete(t); what(); }, ms); timers.current.add(t); };
  function stopAll() { timers.current.forEach(clearTimeout); timers.current.clear(); drum.quiet(); }

  /** One beat of the visitor. Everything that shows or sounds because of it starts here, at once. */
  function beat(from: "touch" | "mic") {
    const at = now(), p = visit.phaseNow.current as Phase, g = play.current;
    if (!beats.take(at, from)) return;
    if (from === "touch") { drum.wake(); v.unlock(); }
    if (p === "job") { cues.beat(at, from); void go("watch"); return; } // already clapping, so no more words
    if (p === "waiting" || p === "arrive" || p === "ask" || p === "done") return;
    cues.beat(at, from);
    // With the microphone on, our own claps would come back in as beats. Then there is light and movement, and the visitor's own sound.
    const aloud = v.mic !== "on";
    if (aloud) drum.clap(1 + Math.floor(g.joined / 3), 0, 0.8);
    if (g.over) return;
    if (p === "turn") {
      g.times.push(at); setLate(false); setStuck(false);
      const n = g.times.length;
      if (aloud) { drum.hit(n % 2 ? "dha" : "tin", 0, 0.75); drum.bells(90); }
      setLit(n); g.joined = Math.min(most, g.joined + 1); setJoined(g.joined); cues.send("join", at);
      if (n < dance.beats) return;
      g.over = true; g.round++;
      later(180, () => cues.send("whirl", now()));
      later(950, () => void go(g.round < dance.rounds.length ? "next" : "lead"));
    } else if (p === "leading") {
      g.times.push(at); setLate(false); setStuck(false);
      if (aloud) {
        const n = g.times.length, gap = at - (g.times[n - 2] ?? -9999);
        drum.hit(n % 2 ? "dha" : "tin", 0, 0.95);
        if (gap > 300 && gap < 1000) drum.hit("tin", gap / 2, 0.3); // a light hit in between, so any beat sounds like a dance
      }
    }
  }

  const latest = useRef({ go, finish }); useEffect(() => { latest.current = { go, finish }; });
  function finish() {
    const g = play.current;
    if (g.over) return;
    g.over = true; void go("finale");
  }

  // What each moment does by itself.
  useEffect(() => {
    const g = play.current, going: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number, what: () => void) => { going.push(setTimeout(what, Math.max(0, ms))); };
    if (phase !== "turn") g.over = false;
    setLate(false); setStuck(false);
    if (phase === "watch") {
      const { at, turn } = example(dance.beats, dance.rounds[g.round] ?? dance.rounds[0]), heard = drum.delay;
      setLit(0); cues.waiting = false;
      at.forEach((ms, i) => {
        drum.hit(i % 2 ? "tin" : "dha", ms); drum.clap(3, ms, 0.45);
        wait(ms + heard, () => { setLit(i + 1); cues.beat(now(), "drum"); });
      });
      beats.deafUntil(now() + at.at(-1)! + heard + 230);
      // Cleared here and not after the change, because the first clap may come at the very same moment.
      wait(turn + heard, () => { Object.assign(g, { times: [], over: false, began: now() }); setLit(0); void latest.current.go("turn"); });
      return () => { going.forEach(clearTimeout); drum.quiet(); };
    }
    if (phase === "turn" || phase === "leading") {
      if (phase === "leading") { g.times = []; g.began = now(); }
      g.stumbled = -1;
      const look = setInterval(() => {
        const t = now(), last = g.times.at(-1), since = t - (last ?? g.began), n = g.times.length;
        if (phase === "leading") {
          cues.lively = energy(g.times, t);
          drum.swell(0.25 + cues.lively * 0.75);
          if (ledFor(g.times, t) >= dance.lead) return latest.current.finish();
        }
        if (g.over) return;
        const allowed = last === undefined ? FIRST_LATE : phase === "turn" ? lateAfter(dance.rounds[g.round] ?? 700) : KEEPS_GOING + 500;
        if (since > allowed && g.stumbled !== n) { g.stumbled = n; cues.waiting = true; cues.send("stumble", t); setLate(true); }
        if (since > OFFER_SKIP) setStuck(true);
        if (phase === "turn" && !n && !g.shown && since > SHOW_AGAIN) { g.shown = true; void latest.current.go("watch"); }
      }, 100);
      return () => { clearInterval(look); drum.swell(0); };
    }
    if (phase === "next" || phase === "lead") { g.shown = false; cues.waiting = false; }
    if (phase === "finale") {
      cues.lively = 1; cues.waiting = false;
      cues.send("whirl", now());
      [0, 170, 340, 680].forEach((ms, i) => {
        drum.hit(i === 1 ? "tin" : "dha", ms, i === 3 ? 1.2 : 0.8); drum.clap(7, ms, i === 3 ? 1.1 : 0.6);
        wait(ms, () => cues.beat(now(), "party"));
      });
      drum.bells(700); drum.bells(850);
      wait(1500, () => void latest.current.go("win"));
    }
    if (phase === "win" || phase === "done") {
      // They go on by themselves for a while.
      cues.waiting = false; cues.lively = phase === "win" ? 0.8 : 0.3;
      const on = setInterval(() => cues.beat(now(), "party"), phase === "win" ? 480 : 900);
      return () => { clearInterval(on); going.forEach(clearTimeout); };
    }
    if (phase === "ask") cues.lively = 0;
    return () => going.forEach(clearTimeout);
  }, [phase, dance, drum, cues, beats]);

  useEffect(() => { drum.setMuted(v.muted); }, [drum, v.muted]);
  useEffect(() => {
    const mine = timers.current, wake = () => drum.wake();
    window.addEventListener("click", wake); // a phone may let sound start only here
    if (navigator.userActivation?.hasBeenActive) drum.wake();
    return () => { window.removeEventListener("click", wake); mine.forEach(clearTimeout); drum.close(); };
  }, [drum]);

  function again() {
    stopAll(); Object.assign(play.current, { round: 0, times: [], shown: false, over: false, joined: dance.start });
    cues.lively = 0; cues.waiting = false; cues.send("clear", now()); setLit(0); setJoined(dance.start); visit.again();
  }
  /** Goes on without the beats. Whoever has not come yet comes now. */
  function skip() {
    const g = play.current;
    if (phase === "leading") return finish();
    while (g.joined < dance.start + dance.beats * (g.round + 1)) { g.joined++; cues.send("join", now()); }
    setJoined(g.joined); g.round++; g.over = true;
    void go(g.round < dance.rounds.length ? "next" : "lead");
  }

  // A beat counts when the finger comes down, not when it leaves. A click without a finger or a key comes from a screen reader.
  const seen = useRef(-9999);
  const press = {
    onPointerDown: (e: { button: number }) => { if (e.button) return; seen.current = now(); beat("touch"); },
    onPointerUp: () => { seen.current = now(); },
    onKeyDown: (e: KeyboardEvent) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) { seen.current = now(); beat("touch"); } },
    onClick: () => { if (now() - seen.current > 900) beat("touch"); },
  };

  const playing = PLAYING.includes(phase), big = playing || phase === "job";
  const told = phase === "watch" ? ui.watch : phase === "turn" ? (late ? ui.waiting : ui.turn) : phase === "leading" || phase === "finale" ? (late ? ui.waiting : ui.leading) : null;
  const line = told && visit.line ? { ...visit.line, text: told } : visit.line;
  return (
    <div className="dance" data-playing={playing}>
      <Frame visit={{ ...visit, line, again }} kit={kit} begin={ui.begin} mapUrl={mapUrl} world={world} mock={mock} facts={facts}
        words={{ ...ui, mic: big ? ui.micClap : undefined }} who={guide.name}
        scene={<Stage who={guide.theme} phase={phase} talking={visit.speaker === "guide" && !told} label={`${ui.title}. ${ui.where}`} cues={cues} start={dance.start} beats={dance.beats} lit={lit} joined={joined} all={most}
          onTap={() => beat("touch")} />}
        actions={<>
          {big && <Nudge key="clap" on={phase === "turn" && !lit}><button className="go dance-clap" {...press}>{ui.clap}</button></Nudge>}
          {phase === "arrive" && <button onClick={() => { v.unlock(); void go("job"); }}>{all.common.skip}</button>}
          {stuck && (phase === "turn" || phase === "leading") && <button onClick={skip}>{all.common.skip}</button>}
          {visit.asksNow && <>
            <button onClick={() => visit.pick("hint")}>{ui.slower}</button>
            <button onClick={() => visit.pick("yes")}>{ui.faster}</button>
            <button onClick={() => visit.pick("hint")}>{ui.same}</button>
          </>}
          {phase === "ask" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("done")}>{all.common.finish}</button></Nudge>}
        </>} />
    </div>
  );
}
