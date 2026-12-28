"use client";
import { useEffect, useRef, useState } from "react";
import { COLUMNS, readNotes, TUNE } from "@/lib/stories/hampi";
import Answers from "../visit/Answers";
import Frame from "../visit/Frame";
import Nudge from "../visit/Nudge";
import type { Opened } from "../visit/open";
import { noteSound } from "../visit/sounds";
import { useVisit } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

/** Time between two notes, and how long a column stays lit. */
const STEP = 750, RING = 600;
/** A second tap on the same column this soon is a double tap, not a note. The tune never plays one column twice in a row. */
const TWICE = 350;

export default function Play({ kit, facts, mapUrl, mock }: Opened) {
  const { guide, words: all } = kit, ui = all.hampi.ui;
  const [sound, setSound] = useState<{ lit: number | null; beat: number }>({ lit: null, beat: 0 });
  const [right, setRightState] = useState(0);
  /** The round is decided, by a wrong note or the last one. Later taps wait for the next round. */
  const over = useRef(false);
  const pressed = useRef({ column: -1, at: 0 });
  const rightNow = useRef(0), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const setRight = (n: number) => { rightNow.current = n; setRightState(n); };
  const visit = useVisit({
    place: "hampi", kit, first: "arrive" as Phase, asks: "why", praise: "yes",
    says: { arrive: "arrive", greet: "greet", play: "job", wrong: "wrong", cheer: "cheer", why: "why", done: "bye" },
    next: { arrive: "greet", greet: "listen", wrong: "listen", cheer: "why" },
    // The microphone must not take the notes for speech.
    want: (p) => (p === "listen" || p === "tune" || sound.lit !== null ? "nothing" : "talk"),
    onWords: (words): boolean => onWords(words),
  });
  const { phase, go } = visit;

  const later = (ms: number, what: () => void) => { timers.current.push(setTimeout(what, ms)); };
  function quiet() { timers.current.forEach(clearTimeout); timers.current = []; setSound((s) => ({ ...s, lit: null })); }
  function ring(i: number) {
    noteSound(visit.voice.muted, [{ pitch: COLUMNS[i], at: 0 }]);
    setSound((s) => ({ lit: i, beat: s.beat + 1 }));
    later(RING, () => setSound((s) => ({ ...s, lit: null })));
  }

  // The guide's tune, and the visitor's tune in full at the end.
  const latest = useRef({ ring, go });
  useEffect(() => { latest.current = { ring, go }; });
  useEffect(() => {
    if (phase !== "listen" && phase !== "tune") return;
    const all = [...TUNE.map((n, i) => setTimeout(() => latest.current.ring(n), 350 + i * STEP)),
      setTimeout(() => void latest.current.go(phase === "listen" ? "play" : "cheer"), 350 + TUNE.length * STEP + (phase === "tune" ? 900 : 100))];
    return () => all.forEach(clearTimeout);
  }, [phase]);
  useEffect(() => { if (phase === "play") over.current = false; }, [phase]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function tap(i: number) {
    if (visit.phaseNow.current !== "play" || over.current) return;
    visit.voice.unlock(); visit.voice.stop();
    setSound((s) => ({ ...s, lit: null })); ring(i);
    if (i !== TUNE[rightNow.current]) { over.current = true; setRight(0); later(RING, () => { if (visit.phaseNow.current === "play") void go("wrong"); }); return; }
    setRight(rightNow.current + 1);
    if (rightNow.current === TUNE.length) { over.current = true; later(RING + 150, () => visit.act("tune")); }
  }
  /** A finger on a column or a button. */
  function press(i: number) {
    const now = performance.now(), twice = pressed.current.column === i && now - pressed.current.at < TWICE;
    pressed.current = { column: i, at: now };
    if (!twice) tap(i);
  }
  function onWords(words: string) {
    const notes = visit.phaseNow.current === "play" ? readNotes(words) : null;
    if (notes) playAll(notes);
    return !!notes;
  }
  function playAll(notes: number[]) { if (over.current) return; quiet(); setRight(0); notes.forEach((n, i) => later(i * STEP, () => tap(n))); }
  function listenAgain() { quiet(); setRight(0); visit.act("listen"); }

  return (
    <Frame visit={{ ...visit, again: () => { quiet(); setRight(0); visit.again(); } }} kit={kit} begin={ui.begin} mapUrl={mapUrl} mock={mock} facts={facts}
      words={{ ...ui, invented: phase === "done" ? `${visit.line?.text ?? ""} ${ui.invented}` : ui.invented }}
      who={guide.name}
      doing={phase === "listen" ? ui.hearing : phase === "tune" ? ui.playing : undefined}
      scene={<Scene who={guide.theme} phase={phase} talking={visit.speaker as "guide" | null} label={`${ui.title}. ${ui.where}`} lit={sound.lit} beat={sound.beat} right={right} onColumn={press} />}
      actions={<>
        {phase === "arrive" && <button onClick={() => { visit.voice.unlock(); go("greet"); }}>{all.common.skip}</button>}
        {(phase === "greet" || phase === "wrong") && <Nudge on={phase === "wrong" ? !visit.settling : visit.yourTurn}><button className="go" onClick={listenAgain}>{phase === "greet" ? ui.play : ui.repeat}</button></Nudge>}
        {phase === "play" && <>
          <span className="hampi-keys">{COLUMNS.map((_, i) => <button key={i} className="go" aria-label={`${ui.column} ${i + 1}`} onClick={() => press(i)}>{i + 1}</button>)}</span>
          <button onClick={listenAgain}>{ui.repeat}</button>
        </>}
        {visit.asksNow && <Answers visit={visit} label={all.common.hint}>
          <button onClick={() => visit.pick("hint")}>{ui.hollow}</button>
          <button onClick={() => visit.pick("yes")}>{ui.yes}</button>
          <button onClick={() => visit.pick("hint")}>{ui.bell}</button>
        </Answers>}
        {phase === "why" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("done")}>{all.common.finish}</button></Nudge>}
      </>} />
  );
}
