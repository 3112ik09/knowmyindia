"use client";
import { useRef, useState } from "react";
import { COMMON } from "@/lib/stories/common";
import { ENOUGH, FACTS, readWindow, UI, WINDOWS, type HawaLanguage, type HawaLine } from "@/lib/stories/hawa-mahal";
import Frame, { type Fact } from "../visit/Frame";
import { useVisit, type Lines } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

type Props = { lines: Lines<HawaLanguage, HawaLine>; languages: HawaLanguage[]; facts: Fact[]; mapUrl: string; mock: boolean };
const SHUT = Array<boolean>(WINDOWS).fill(false);
/** How many small windows one press of the button opens. */
const PRESS = 4;

export default function Play({ lines, languages, facts, mapUrl, mock }: Props) {
  const [open, setOpenState] = useState(SHUT);
  const openNow = useRef(SHUT);
  const setOpen = (o: boolean[]) => { openNow.current = o; setOpenState(o); };
  const visit = useVisit<Phase, HawaLanguage, HawaLine>({
    place: "hawa-mahal", languages, lines, first: "greet", asks: "why", praise: "yes",
    says: { greet: "greet", room: "job", seen: "seen", cool: "cool", why: "why" },
    next: { greet: "room", seen: "room", cool: "why" },
    want: () => "talk",
    onWords: (words): boolean => onWords(words),
  });
  const { language, phase, go } = visit;
  const t = (k: keyof typeof UI) => UI[k][language];
  /** The visitor may open windows before Gulab has finished talking. */
  function working(): boolean { const p = visit.phaseNow.current; return p === "greet" || p === "room"; }

  function show(next: boolean[]) {
    if (!working() && visit.phaseNow.current !== "seen") return;
    visit.voice.unlock();
    if (next.filter(Boolean).length < ENOUGH) return setOpen(next);
    setOpen(SHUT.map(() => true)); visit.prefetch("why"); void go("cool");
  }
  const small = (i: number) => { if (!openNow.current[i]) show(openNow.current.map((o, j) => o || j === i)); };
  /** Opens the next few that are still shut. */
  function openMore(n: number) { let left = n; show(openNow.current.map((o) => o || left-- > 0)); }
  /** "Small windows" also works while the big one is still open. */
  function onWords(words: string) {
    const which = working() || visit.phaseNow.current === "seen" ? readWindow(words) : null;
    if (which === "small") openMore(WINDOWS); else if (which === "big") big();
    return !!which;
  }
  function big() { if (!working()) return; visit.voice.unlock(); void go("seen"); }

  return (
    <Frame visit={{ ...visit, again: () => { setOpen(SHUT); visit.again(); } }} begin={UI.begin} mapUrl={mapUrl} mock={mock}
      words={{ title: t("title"), where: t("where"), thinking: t("thinking"), type: t("type"), stamp: t("stamp"), invented: t("invented") }}
      who={t("guide")}
      facts={facts.map((f) => ({ ...f, local: language === "en-IN" ? undefined : FACTS[f.id]?.[language] }))}
      scene={<Scene phase={phase} talking={visit.speaker as "guide" | null} label={`${t("title")}. ${t("where")}`} open={open} onSmall={small} onBig={big} />}
      actions={<>
        {(phase === "greet" || phase === "room") && <>
          <button className="go" onClick={big}>{t("big")}</button>
          <button className="go" onClick={() => openMore(PRESS)}>{t("small")}</button>
        </>}
        {phase === "seen" && <button className="go" onClick={() => { visit.voice.unlock(); go("room"); }}>{t("shut")}</button>}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("hint")}>{t("pretty")}</button>
          <button onClick={() => visit.pick("yes")}>{t("yes")}</button>
          <button onClick={() => visit.pick("hint")}>{t("dust")}</button>
        </>}
        {phase === "why" && visit.solved && <button className="go" onClick={() => go("done")}>{COMMON.finish[language]}</button>}
      </>} />
  );
}
