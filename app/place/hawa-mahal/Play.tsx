"use client";
import { useRef, useState } from "react";
import { ENOUGH, readShut, readWindow, WINDOWS } from "@/lib/stories/hawa-mahal";
import Answers from "../visit/Answers";
import Frame from "../visit/Frame";
import Nudge from "../visit/Nudge";
import type { Opened } from "../visit/open";
import { useVisit } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

const SHUT = Array<boolean>(WINDOWS).fill(false);
/** How many small windows one press of the button opens. */
const PRESS = 4;

export default function Play({ kit, facts, mapUrl, mock }: Opened) {
  const { guide, words: all } = kit, ui = all["hawa-mahal"].ui;
  const [open, setOpenState] = useState(SHUT);
  const openNow = useRef(SHUT);
  const setOpen = (o: boolean[]) => { openNow.current = o; setOpenState(o); };
  const visit = useVisit({
    place: "hawa-mahal", kit, first: "arrive" as Phase, asks: "why", praise: "yes",
    says: { arrive: "arrive", greet: "greet", room: "job", seen: "seen", cool: "cool", why: "why" },
    next: { arrive: "greet", greet: "room", seen: "room", cool: "why" },
    want: () => "talk",
    onWords: (words): boolean => onWords(words),
  });
  const { phase, go } = visit;
  /** The visitor may open windows before the guide has finished talking. */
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
    if (visit.phaseNow.current === "seen" && which !== "small") { if (!readShut(words)) return false; void go("room"); return true; }
    if (which === "small") openMore(WINDOWS); else if (which === "big") big();
    return !!which;
  }
  function big() { if (!working()) return; visit.voice.unlock(); void go("seen"); }

  return (
    <Frame visit={{ ...visit, again: () => { setOpen(SHUT); visit.again(); } }} kit={kit} begin={ui.begin} mapUrl={mapUrl} mock={mock} facts={facts} words={ui} who={guide.name}
      scene={<Scene guide={guide.theme} phase={phase} talking={visit.speaker as "guide" | null} label={`${ui.title}. ${ui.where}`} open={open} onSmall={small} onBig={big} />}
      actions={<>
        {phase === "arrive" && <button onClick={() => { visit.voice.unlock(); go("greet"); }}>{all.common.skip}</button>}
        {(phase === "greet" || phase === "room") && <>
          <button className="go" onClick={big}>{ui.big}</button>
          <button className="go" onClick={() => openMore(PRESS)}>{ui.small}</button>
        </>}
        {/* The guide is calling for it, so the button asks while they speak. */}
        {phase === "seen" && <Nudge on={!visit.settling}><button className="go" onClick={() => { visit.voice.unlock(); go("room"); }}>{ui.shut}</button></Nudge>}
        {visit.asksNow && <Answers visit={visit} label={all.common.hint}>
          <button onClick={() => visit.pick("hint")}>{ui.pretty}</button>
          <button onClick={() => visit.pick("yes")}>{ui.yes}</button>
          <button onClick={() => visit.pick("hint")}>{ui.dust}</button>
        </Answers>}
        {phase === "why" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("done")}>{all.common.finish}</button></Nudge>}
      </>} />
  );
}
