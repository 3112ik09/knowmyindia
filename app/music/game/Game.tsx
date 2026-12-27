"use client";
// The music game: touch it, hear a short story, say a tune, then make your own. Nothing is asked and nothing is wrong.
// It is the same for every instrument. The instrument itself is data (lib/music/instruments.ts) and a picture.
import { useEffect, useRef, useState, type ComponentType } from "react";
import type { Instrument } from "@/lib/music/instruments";
import { loop, MOST, spoken, tapped, type Hit } from "@/lib/music/tune";
import { readInvite, readTry } from "@/lib/music/words";
import { wordsIn } from "@/lib/stories/choice";
import type { SignedLine } from "@/lib/story";
import Frame from "../../place/visit/Frame";
import Nudge from "../../place/visit/Nudge";
import type { Opened } from "../../place/visit/open";
import { useVisit } from "../../place/visit/useVisit";
import Beads from "./Beads";
import { perform } from "./perform";
import { hum, play, prepare, silence, wake } from "./sound";
import type { Phase, PictureProps, Strings } from "./types";
import "./game.css";

/** After this many touches the button asks to be pressed, and after ENOUGH of them a pause moves on by itself. */
const FEW = 4, ENOUGH = 8, PAUSE_MS = 3500;
/** A try by hand is over after a pause. A short one may still go on. */
const OVER_MS = 1100, SHORT_MS = 2600;
/** Nothing has come for this long, so they may go on. */
const SLOW_MS = 7000;
/** The visitor has stopped adding to their tune, so the button asks to be pressed. */
const RESTED_MS = 1400;
/** While the guide talks, the instrument is softer than the voice. */
const UNDER = 0.4;
/** A second press this soon was meant for the button that was there before. */
const TWICE_MS = 450;
/** What is shown over the instrument: some notes, and the one that sounds now. */
type Beat = { notes: readonly string[]; at: number };
const COPYING: Phase[] = ["speak", "show", "turn", "answer", "spoke"];

export default function Game({ kit, facts, mapUrl, world, mock, instrument, Picture }: Opened & { instrument: Instrument; Picture: ComponentType<PictureProps> }) {
  const { id, parts, notes, pattern, step, keys } = instrument;
  const { guide, words: all } = kit, ui = all[id].ui, names = ui as Record<string, string>;
  const picture = useRef<Strings>(null);
  const [touches, setTouches] = useState(0);
  const [sounding, setSounding] = useState(false); // the microphone must not take our own sounds for speech
  const [beat, setBeat] = useState<Beat>({ notes: pattern, at: -1 });
  const [slow, setSlow] = useState(false);
  // Their own tune. It lives here only, and is gone with the page.
  const [tune, setTuneState] = useState<Hit[]>([]), [playing, setPlaying] = useState<"once" | "loop" | null>(null), [at, setAt] = useState(-1), [rested, setRested] = useState(false);
  const [past, setPast] = useState<SignedLine | null>(null); // an answer of the guide that they have read, since they play on
  const tuneNow = useRef<Hit[]>([]), tried = useRef<Hit[]>([]), lastTap = useRef<number>(undefined), praised = useRef(false), pressed = useRef(0);
  const ring = useRef<ReturnType<typeof setTimeout>>(undefined), over = useRef<ReturnType<typeof setTimeout>>(undefined), rest = useRef<ReturnType<typeof setTimeout>>(undefined), end = useRef<() => void>(undefined);
  const setTune = (t: Hit[]) => { tuneNow.current = t; setTuneState(t); };

  const visit = useVisit({
    place: id, kit, first: "arrive" as Phase,
    says: { arrive: "touch", origin: "origin", player: "player", speak: "speak", spoke: "spoke", yours: "yours" },
    next: { origin: "player", player: "speak", speak: "show" },
    want: (p) => (sounding || playing || p === "show" || p === "answer" ? "nothing" : "talk"),
    onWords: (words): boolean => onWords(words),
  });
  const { phase, go, act } = visit, muted = visit.voice.muted;

  /** One sound. `late`: it starts in so many milliseconds, and is seen by itself then. */
  function sound(part: string, late = 0) {
    if (!muted) play(instrument, part, { late, loud: visit.voice.state === "speaking" ? UNDER : 1 });
    clearTimeout(ring.current); setSounding(true); ring.current = setTimeout(() => setSounding(false), late + parts[part].lasts * 1000 + 150);
  }
  /** Plays some sounds by itself. */
  function playThrough(hits: readonly Hit[], show: (i: number) => void, through: () => void, every?: number) {
    end.current?.();
    end.current = perform(hits, { sound: (p, late) => latest.current.sound(p, late), show: (h, i) => { picture.current?.strike(h.part); show(i); }, through }, { every });
  }
  /** The guide's pattern, or what the visitor did. It has no buttons, so it must always come to its end. */
  function itself() {
    const p = visit.phaseNow.current; if (p !== "show" && p !== "answer") return;
    const hits = p === "show" ? spoken([], pattern.map((n) => notes[n]), step) : loop(tried.current, step).hits, mine = hits.map((h) => parts[h.part].note);
    setBeat({ notes: mine, at: -1 });
    playThrough(hits, (i) => setBeat({ notes: mine, at: i }), () => { if (p === "show") latest.current.act("turn"); else void latest.current.go("spoke"); });
  }
  /** Ends whatever plays by itself. */
  function stop() { end.current?.(); end.current = undefined; silence(); setPlaying(null); setAt(-1); }

  /** Milliseconds since the last tap, if nothing else came in between. */
  function since() { const now = performance.now(), last = lastTap.current; lastTap.current = now; return last === undefined ? undefined : now - last; }
  /** A finger, a key or a button. It always sounds. */
  function touch(part: string, where?: { x: number; y: number }) {
    const p = visit.phaseNow.current;
    if (p === "yours" && playing === "once") stop();
    sound(part); picture.current?.strike(part, where);
    if (visit.voice.state !== "speaking") setPast(visit.line);
    if (p === "waiting") visit.begin(); else visit.voice.unlock();
    if (p === "waiting" || p === "arrive") setTouches((n) => n + 1);
    if (p === "turn" && tried.current.length < pattern.length * 4) {
      const mine = (tried.current = tapped(tried.current, part, since(), step)); clearTimeout(over.current);
      setBeat({ notes: mine.map((h) => parts[h.part].note), at: mine.length - 1 });
      over.current = setTimeout(() => latest.current.tryOver(), mine.length < pattern.length ? SHORT_MS : OVER_MS);
    }
    if (p === "spoke") { fresh(); since(); setTune(tapped([], part, undefined, step)); void go("yours", true); restSoon(); }
    // Over their own tune, the touch only plays along.
    if (p === "yours" && playing !== "loop") { setTune(tapped(tuneNow.current, part, since(), step)); restSoon(); }
  }
  function restSoon() { setRested(false); clearTimeout(rest.current); rest.current = setTimeout(() => setRested(true), RESTED_MS); }
  /** They tried it by hand, and now they wait. Whoever is typing is not carried away. */
  function tryOver() { if (visit.phaseNow.current === "turn" && !visit.text.trim() && visit.voice.state !== "hearing") act("answer"); }
  /** Nothing said or played yet. */
  function fresh() { clearTimeout(over.current); clearTimeout(rest.current); lastTap.current = undefined; tried.current = []; setBeat({ notes: pattern, at: -1 }); setRested(false); }

  /** The visitor's words, spoken or typed. Return false and they go to the guide. */
  function onWords(words: string): boolean {
    const p = visit.phaseNow.current, is = (label: string) => wordsIn(words) === wordsIn(label);
    if (p === "speak" || p === "turn") {
      const mine = readTry(words, instrument); if (!mine) return false;
      clearTimeout(over.current); tried.current = spoken([], mine.map((n) => notes[n]), step); act("answer");
      return true;
    }
    if (p === "spoke") {
      const reply = is(ui.own) ? "yes" : is(ui.end) ? "no" : readInvite(words, instrument); if (!reply) return false;
      if (reply === "no") void go("done"); else if (reply === "yes") own(); else { own(true); addSpoken(reply); }
      return true;
    }
    if (p === "yours") {
      const mine = readTry(words, instrument);
      if (is(ui.end)) finish(); else if (is(ui.startAgain)) startAgain(); else if (is(ui.playIt) && tuneNow.current.length) playIt(); else if (is(ui.stopIt) && playing) stop();
      else { if (playing) stop(); lastTap.current = undefined; if (!mine) return false; addSpoken(mine); }
      return true;
    }
    // Before that, the drums simply answer. The story goes on afterwards.
    const early = p === "arrive" || p === "origin" || p === "player" ? instrument.read(words) : null; if (!early) return false;
    playThrough(spoken([], early.map((n) => notes[n]), step), () => {}, () => { const now = visit.phaseNow.current; if (now === p && p !== "arrive") void latest.current.go("speak"); });
    return true;
  }

  /** Their own tune begins. `quiet`: they have begun already, so the guide does not talk over it. */
  function own(quiet = false) { fresh(); setTune([]); void go("yours", quiet); }
  /** What they said joins the tune at an even beat, and the drums play it back once. */
  function addSpoken(said: readonly string[]) {
    const was = tuneNow.current.length, now = spoken(tuneNow.current, said.map((n) => notes[n]), step), from = now[was]?.at ?? 0;
    lastTap.current = undefined; setTune(now); clearTimeout(rest.current); setRested(false);
    if (now.length === was) return setRested(true); // it was full
    setPlaying("once"); playThrough(now.slice(was).map((h) => ({ ...h, at: h.at - from })), (i) => setAt(was + i), () => { stop(); setRested(true); });
  }
  function playIt() {
    pressed.current = Date.now(); lastTap.current = undefined; visit.voice.stop(); visit.voice.cancel(); setPast(visit.line);
    const { hits, length } = loop(tuneNow.current, step);
    setAt(-1); setPlaying("loop"); playThrough(hits, setAt, () => latest.current.praise(), length);
  }
  /** The first time that it has been played back. */
  function praise() { if (praised.current || visit.phaseNow.current !== "yours" || visit.text.trim()) return; praised.current = true; void visit.say("tune"); }
  function playOrStop() { if (playing) { if (Date.now() - pressed.current > TWICE_MS) { stop(); praise(); } } else playIt(); }
  function startAgain() { pressed.current = Date.now(); stop(); fresh(); setTune([]); setPast(visit.line); }
  function finish() { stop(); void go("done"); }

  const latest = useRef({ sound, tryOver, go, act, touch, fresh, visit, praise, stop, itself });
  useEffect(() => { latest.current = { sound, tryOver, go, act, touch, fresh, visit, praise, stop, itself }; });
  useEffect(() => { prepare(instrument); }, [instrument]);
  // The instrument plays by itself: the guide's pattern, or what the visitor did.
  useEffect(() => {
    // What the drums still answered to earlier words does not run into the next line.
    if (phase === "origin" || phase === "player" || phase === "speak") end.current?.();
    if (phase === "speak") latest.current.fresh();
    if (phase === "spoke") {
      // Everything at once, twice.
      const both = [0, 260].map((ms) => setTimeout(() => Object.values(notes).forEach((p) => { latest.current.sound(p); picture.current?.strike(p); }), ms));
      return () => both.forEach(clearTimeout);
    }
    if (phase === "turn") {
      latest.current.fresh();
      const t = setTimeout(() => setSlow(true), SLOW_MS); return () => { clearTimeout(t); setSlow(false); };
    }
    if (phase !== "show" && phase !== "answer") return;
    latest.current.itself();
    return () => end.current?.();
  }, [phase, notes]);
  // The drone, under their own tune.
  useEffect(() => { if (playing === "loop" && !muted) return hum(); }, [playing, muted]);
  useEffect(() => { if (muted) silence(); }, [muted]);
  // They have played, and now they rest.
  const resting = phase === "arrive" && touches >= ENOUGH && visit.yourTurn && !visit.text;
  useEffect(() => { if (!resting) return; const t = setTimeout(() => void latest.current.go("origin"), PAUSE_MS); return () => clearTimeout(t); }, [resting, touches]);
  // Nothing plays on when the page is left or put away. What had to come to its end begins again when they are back.
  useEffect(() => {
    const away = () => { if (document.hidden) latest.current.stop(); else latest.current.itself(); };
    document.addEventListener("visibilitychange", away);
    return () => { document.removeEventListener("visibilitychange", away); [ring, over, rest].forEach((t) => clearTimeout(t.current)); end.current?.(); silence(); };
  }, []);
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

  const again = () => { praised.current = false; setTouches(0); stop(); fresh(); setTune([]); visit.again(); };
  // Between two lines of the guide, the caption says what to do. The guide's answer to something else stays until they play on.
  const talking = visit.voice.state === "speaking", fixed = !visit.line || visit.line === past || Object.values(kit.lines).some((l) => l.text === visit.line!.text);
  const caption = phase === "turn" && fixed ? ui.turn : phase === "yours" && fixed && !talking ? (playing ? ui.playing : ui.making) : null;
  const shown = caption && visit.line ? { ...visit.line, text: caption } : visit.line;
  // Long talk is shown a few notes at a time.
  const from = beat.at < 0 ? 0 : beat.at - (beat.at % 4), some = beat.notes.slice(from, from + 4), slots = Math.max(some.length, phase === "answer" || phase === "spoke" ? 0 : pattern.length);
  const any = tune.length > 0;

  return (
    <Frame visit={{ ...visit, line: shown, again }} kit={kit} begin={ui.begin} mapUrl={mapUrl} world={world} mock={mock} facts={facts}
      words={{ ...ui, mic: phase === "turn" ? all.common.speak : undefined }}
      who={guide.name} hold doing={phase === "show" ? ui.watch : phase === "answer" ? ui.playing : undefined}
      scene={<>
        {phase === "arrive" && !touches && <i className="mg-touch" hidden />}
        <Picture ref={picture} who={guide.theme} phase={phase} lit={phase === "spoke" || phase === "done" || playing === "loop"} talking={visit.speaker !== null} label={`${ui.title}. ${ui.where}`} names={names} named={COPYING.includes(phase) || phase === "yours"} onTouch={touch} />
        {COPYING.includes(phase) && <p className="mg-beat" aria-hidden="true" data-win={phase === "spoke"}>
          {Array.from({ length: slots }, (_, i) => {
            const n = some[i], on = phase === "spoke" || (n !== undefined && (phase === "turn" && beat.at >= 0 ? true : from + i === beat.at));
            return <span key={`${from + i}${on}`} data-note={n} data-kind={n && Object.keys(notes).indexOf(n)} data-on={on}>{n && names[n]}</span>;
          })}
        </p>}
        {phase === "yours" && <Beads notes={tune.map((h) => parts[h.part].note)} kinds={Object.keys(notes)} at={at} />}
      </>}
      actions={<>
        {phase === "arrive" && <Nudge on={touches >= FEW && visit.yourTurn}><button className={touches >= FEW ? "go" : undefined} onClick={() => go("origin")}>{ui.carry}</button></Nudge>}
        {(phase === "origin" || phase === "player") && <button onClick={() => go("speak")}>{all.common.skip}</button>}
        {phase === "speak" && <button onClick={() => act("show")}>{all.common.skip}</button>}
        {phase === "turn" && <>
          <button onClick={() => act("show")}>{ui.repeat}</button>
          <button data-shut={!slow} onClick={() => own()}>{all.common.skip}</button>
        </>}
        {phase === "spoke" && <><Nudge on={visit.yourTurn}><button className="go" onClick={() => own()}>{ui.own}</button></Nudge><button onClick={() => go("done")}>{ui.end}</button></>}
        {/* The buttons that cannot be used yet keep their room, so the drums never move under a finger. */}
        {phase === "yours" && <>
          <span className="mg-room" data-shut={!any}><Nudge on={any && rested && !playing && (tune.length >= FEW || tune.length === MOST) && visit.yourTurn}><button className="go mg-two" onClick={playOrStop}><span data-shut={!!playing}>{ui.playIt}</span><span data-shut={!playing}>{ui.stopIt}</span></button></Nudge></span>
          <button data-shut={!any} onClick={(e) => { startAgain(); if (e.detail === 0) document.querySelector<HTMLElement>("[data-part]")?.focus(); }}>{ui.startAgain}</button>
          <button className="mg-end" onClick={() => { if (Date.now() - pressed.current > TWICE_MS) finish(); }}>{ui.end}</button>
        </>}
      </>} />
  );
}
