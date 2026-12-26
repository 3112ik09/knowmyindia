"use client";
import { useEffect, useRef, useState } from "react";
import { COMMON } from "@/lib/stories/common";
import { COLUMNS, FACTS, readNotes, TUNE, UI, type HampiLanguage, type HampiLine } from "@/lib/stories/hampi";
import Frame, { type Fact } from "../visit/Frame";
import { noteSound } from "../visit/sounds";
import { useVisit, type Lines } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

type Props = { lines: Lines<HampiLanguage, HampiLine>; languages: HampiLanguage[]; facts: Fact[]; mapUrl: string; mock: boolean };
/** Time between two notes, and how long a column stays lit. */
const STEP = 750, RING = 600;

export default function Play({ lines, languages, facts, mapUrl, mock }: Props) {
  const [sound, setSound] = useState<{ lit: number | null; beat: number }>({ lit: null, beat: 0 });
  const [right, setRightState] = useState(0);
  /** The round is decided, by a wrong note or the last one. Later taps wait for the next round. */
  const over = useRef(false);
  const rightNow = useRef(0), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const setRight = (n: number) => { rightNow.current = n; setRightState(n); };
  const visit = useVisit<Phase, HampiLanguage, HampiLine>({
    place: "hampi", languages, lines, first: "greet", asks: "why", praise: "yes",
    says: { greet: "greet", play: "job", wrong: "wrong", cheer: "cheer", why: "why", done: "bye" },
    next: { greet: "listen", wrong: "listen", cheer: "why" },
    // The microphone must not take the notes for speech.
    want: (p) => (p === "listen" || p === "tune" || sound.lit !== null ? "nothing" : "talk"),
    onWords: (words): boolean => onWords(words),
  });
  const { language, phase, go } = visit;
  const t = (k: keyof typeof UI) => UI[k][language];

  const later = (ms: number, what: () => void) => { timers.current.push(setTimeout(what, ms)); };
  function quiet() { timers.current.forEach(clearTimeout); timers.current = []; setSound((s) => ({ ...s, lit: null })); }
  function ring(i: number) {
    noteSound(visit.voice.muted, [{ pitch: COLUMNS[i], at: 0 }]);
    setSound((s) => ({ lit: i, beat: s.beat + 1 }));
    later(RING, () => setSound((s) => ({ ...s, lit: null })));
  }

  // Channamma's tune, and the visitor's tune in full at the end.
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
  function onWords(words: string) {
    const notes = visit.phaseNow.current === "play" ? readNotes(words) : null;
    if (notes) playAll(notes);
    return !!notes;
  }
  function playAll(notes: number[]) { if (over.current) return; quiet(); setRight(0); notes.forEach((n, i) => later(i * STEP, () => tap(n))); }
  function listenAgain() { quiet(); setRight(0); visit.act("listen"); }

  return (
    <Frame visit={{ ...visit, again: () => { quiet(); setRight(0); visit.again(); } }} begin={UI.begin} mapUrl={mapUrl} mock={mock}
      words={{ title: t("title"), where: t("where"), thinking: t("thinking"), type: t("type"), stamp: t("stamp"), invented: phase === "done" ? `${visit.line?.text ?? ""} ${t("invented")}` : t("invented") }}
      who={t("guide")}
      doing={phase === "listen" ? t("hearing") : phase === "tune" ? t("playing") : undefined}
      facts={facts.map((f) => ({ ...f, local: language === "en-IN" ? undefined : FACTS[f.id]?.[language] }))}
      scene={<Scene phase={phase} talking={visit.speaker as "guide" | null} label={`${t("title")}. ${t("where")}`} lit={sound.lit} beat={sound.beat} right={right} onColumn={tap} />}
      actions={<>
        {(phase === "greet" || phase === "wrong") && <button className="go" onClick={listenAgain}>{t("repeat")}</button>}
        {phase === "play" && <>
          <span className="hampi-keys">{COLUMNS.map((_, i) => <button key={i} className="go" aria-label={`${t("column")} ${i + 1}`} onClick={() => tap(i)}>{i + 1}</button>)}</span>
          <button onClick={listenAgain}>{t("repeat")}</button>
        </>}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("hint")}>{t("hollow")}</button>
          <button onClick={() => visit.pick("yes")}>{t("yes")}</button>
          <button onClick={() => visit.pick("hint")}>{t("bell")}</button>
        </>}
        {phase === "why" && visit.solved && <button className="go" onClick={() => go("done")}>{COMMON.finish[language]}</button>}
      </>} />
  );
}
