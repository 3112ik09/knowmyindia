"use client";
// The music game: touch it, copy a short pattern by voice or by hand, find out why, then play freely.
// It is the same for every instrument. The instrument itself is data (lib/music/instruments.ts) and a picture.
import { useEffect, useRef, useState, type ComponentType } from "react";
import { matches, type Instrument } from "@/lib/music/instruments";
import Frame from "../../place/visit/Frame";
import Nudge from "../../place/visit/Nudge";
import type { Opened } from "../../place/visit/open";
import { useVisit } from "../../place/visit/useVisit";
import { hum, play, prepare, wake } from "./sound";
import type { Phase, PictureProps, Strings } from "./types";
import "./game.css";

/** After this many touches the button asks to be pressed, and after ENOUGH of them a pause moves on by itself. */
const FEW = 4, ENOUGH = 8, PAUSE_MS = 3500;
/** A pattern that was begun and left is forgotten after this long. */
const LEFT_MS = 4000;
const LEAD_MS = 400;
/** What is shown over the instrument: some notes, and the one that sounds now. */
type Beat = { notes: readonly string[]; at: number };

export default function Game({ kit, facts, mapUrl, world, mock, instrument, Picture }: Opened & { instrument: Instrument; Picture: ComponentType<PictureProps> }) {
  const { id, parts, notes, pattern, step, read, keys } = instrument;
  const { guide, words: all } = kit, ui = all[id].ui, names = ui as Record<string, string>;
  const picture = useRef<Strings>(null);
  const [touches, setTouches] = useState(0);
  const [sounding, setSounding] = useState(false); // the microphone must not take our own sounds for speech
  const [beat, setBeat] = useState<Beat>({ notes: pattern, at: -1 });
  const said = useRef<{ notes: string[]; spoken: boolean }>({ notes: [], spoken: false }), missed = useRef(0);
  const ring = useRef<ReturnType<typeof setTimeout>>(undefined), left = useRef<ReturnType<typeof setTimeout>>(undefined), ready = useRef(false);

  const visit = useVisit({
    place: id, kit, first: "arrive" as Phase, asks: "ask", praise: "yes",
    says: { arrive: "arrive", job: "job", wrong: "wrong", win: "win", ask: "ask", free: "free" },
    next: { job: "show", wrong: "show", win: "ask" },
    stage: { win: "after", free: "after" },
    want: (p) => (sounding || p === "show" || p === "answer" || p === "free" ? "nothing" : "talk"),
    onWords: (words): boolean => onWords(words),
  });
  const { phase, go, act } = visit, muted = visit.voice.muted;

  /** One sound: heard at once, then seen. */
  function sound(part: string, at?: { x: number; y: number }) {
    play(instrument, part, muted); picture.current?.strike(part, at);
    clearTimeout(ring.current); setSounding(true); ring.current = setTimeout(() => setSounding(false), parts[part].lasts * 1000 + 150);
  }
  /** A finger, a key or a button. */
  function touch(part: string, at?: { x: number; y: number }) {
    const p = visit.phaseNow.current;
    if (p === "show" || p === "answer") return; // it is playing by itself, for three seconds at most
    sound(part, at);
    if (p === "waiting") visit.begin(); else visit.voice.unlock();
    if (p === "waiting" || p === "arrive") setTouches((n) => n + 1);
    if (p === "turn" && !ready.current) {
      const mine = [...said.current.notes, parts[part].note]; clearTimeout(left.current);
      said.current = { notes: mine, spoken: false }; setBeat({ notes: mine, at: mine.length - 1 });
      if (mine.length < pattern.length) left.current = setTimeout(fresh, LEFT_MS);
      else { ready.current = true; left.current = setTimeout(() => { if (visit.phaseNow.current === "turn") judge(); }, 750); }
    }
  }
  /** Nothing said or played yet in this round. */
  function fresh() { clearTimeout(left.current); ready.current = false; said.current = { notes: [], spoken: false }; setBeat({ notes: pattern, at: -1 }); }
  function judge() {
    const good = matches(said.current.notes, pattern, said.current.spoken, missed.current);
    if (good) { missed.current = 0; void go("win"); } else { missed.current++; void go("wrong"); }
  }
  /** Only while the guide waits for the pattern. At the question, "na" is not an answer for the drums. */
  function onWords(words: string) {
    const p = visit.phaseNow.current, mine = p === "job" || p === "turn" ? read(words) : null;
    if (!mine) return false;
    clearTimeout(left.current); ready.current = true;
    said.current = { notes: mine, spoken: true }; act("answer");
    return true;
  }

  // The instrument plays by itself: the guide's pattern, or what the visitor said.
  const latest = useRef({ sound, judge, go, act, touch, fresh, visit });
  useEffect(() => { latest.current = { sound, judge, go, act, touch, fresh, visit }; });
  useEffect(() => { prepare(instrument); }, [instrument]);
  useEffect(() => {
    if (phase === "turn" || phase === "ask" || phase === "job") latest.current.fresh();
    if (phase === "win") {
      // Everything at once, twice.
      const all = [0, 260].map((ms) => setTimeout(() => Object.values(notes).forEach((p) => latest.current.sound(p)), ms));
      return () => all.forEach(clearTimeout);
    }
    if (phase !== "show" && phase !== "answer") return;
    const mine = phase === "show" ? pattern : said.current.notes;
    setBeat({ notes: mine, at: -1 });
    const timers = mine.map((n, i) => setTimeout(() => { latest.current.sound(notes[n]); setBeat({ notes: mine, at: i }); }, LEAD_MS + i * step));
    timers.push(setTimeout(() => { if (phase === "show") latest.current.act("turn"); else latest.current.judge(); }, LEAD_MS + mine.length * step + 350));
    return () => timers.forEach(clearTimeout);
  }, [phase, pattern, notes, step]);
  // The drone.
  useEffect(() => { if (phase === "free" && !muted) return hum(); }, [phase, muted]);
  useEffect(() => { if (phase === "free") latest.current.visit.voice.closeMic(); }, [phase]);
  // They have played, and now they rest.
  const resting = phase === "arrive" && touches >= ENOUGH && visit.yourTurn && !visit.text;
  useEffect(() => { if (!resting) return; const t = setTimeout(() => void latest.current.go("job"), PAUSE_MS); return () => clearTimeout(t); }, [resting, touches]);
  useEffect(() => () => { clearTimeout(ring.current); clearTimeout(left.current); }, []);
  // Keys play too, but not while someone types.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const part = keys[e.code], on = e.target as HTMLElement;
      if (!part || e.repeat || e.ctrlKey || e.metaKey || e.altKey || on.closest?.("input, textarea, select")) return;
      if (latest.current.visit.phaseNow.current === "done") return;
      e.preventDefault(); latest.current.touch(part);
    };
    // A touch counts as a tap for the browser only when the finger lifts.
    window.addEventListener("keydown", down); window.addEventListener("pointerup", wake);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("pointerup", wake); };
  }, [keys]);

  const again = () => { missed.current = 0; setTouches(0); fresh(); visit.again(); };
  const ours = phase === "turn" && visit.line && Object.values(kit.lines).some((l) => l.text === visit.line!.text);
  const shown = ours ? { ...visit.line!, text: ui.turn } : visit.line; // the guide's own answer to something else stays
  // Long talk is shown a few notes at a time.
  const from = beat.at < 0 ? 0 : beat.at - (beat.at % 4), some = beat.notes.slice(from, from + 4), slots = Math.max(some.length, phase === "answer" ? 0 : pattern.length);
  const copying = phase === "job" || phase === "show" || phase === "turn" || phase === "answer" || phase === "win";

  return (
    <Frame visit={{ ...visit, line: shown, again }} kit={kit} begin={ui.begin} mapUrl={mapUrl} world={world} mock={mock} facts={facts}
      words={{ ...ui, mic: phase === "turn" ? all.common.speak : undefined }}
      who={guide.name} hold={phase !== "free"}
      doing={phase === "show" ? ui.watch : phase === "answer" ? ui.playing : phase === "free" ? (visit.voice.state === "speaking" ? visit.line?.text : ui.free) : undefined}
      scene={<>
        <Picture ref={picture} who={guide.theme} phase={phase} talking={visit.speaker !== null} label={`${ui.title}. ${ui.where}`} names={names} named={phase !== "waiting" && phase !== "arrive" && phase !== "done"} onTouch={touch} />
        {copying && <p className="mg-beat" aria-hidden="true" data-win={phase === "win"}>
          {Array.from({ length: slots }, (_, i) => {
            const n = some[i], on = phase === "win" || (n !== undefined && (phase === "turn" && beat.at >= 0 ? true : from + i === beat.at));
            // In the visitor's own round, the discs that are still to come stay empty.
            return <span key={`${from + i}${on}`} data-note={n} data-on={on}>{n && names[n]}</span>;
          })}
        </p>}
      </>}
      actions={<>
        {phase === "arrive" && <Nudge on={touches >= FEW && visit.yourTurn}><button className="go" onClick={() => go("job")}>{ui.carry}</button></Nudge>}
        {(phase === "job" || phase === "wrong") && <button onClick={() => act("show")}>{phase === "job" ? all.common.skip : ui.repeat}</button>}
        {phase === "turn" && <>
          {Object.entries(notes).map(([n, part]) => <button key={n} className="mg-key" data-note={n} onPointerDown={(e) => { if (e.button === 0) touch(part); }} onClick={(e) => { if (e.detail === 0) touch(part); }}>{names[n]}</button>)}
          <button onClick={() => { fresh(); act("show"); }}>{ui.repeat}</button>
        </>}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("hint")}>{ui.louder}</button>
          <button onClick={() => visit.pick("yes")}>{ui.remember}</button>
          <button onClick={() => visit.pick("hint")}>{ui.rest}</button>
        </>}
        {phase === "ask" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("free")}>{ui.carry}</button></Nudge>}
        {phase === "free" && <button className="go" onClick={() => go("done")}>{ui.enough}</button>}
      </>} />
  );
}
