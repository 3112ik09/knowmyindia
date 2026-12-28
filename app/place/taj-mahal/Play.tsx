"use client";
import { useEffect, useRef, useState } from "react";
import { readLean, type Lean } from "@/lib/stories/taj-mahal";
import Answers from "../visit/Answers";
import Frame from "../visit/Frame";
import type { Opened } from "../visit/open";
import { crashSound, rattleSound } from "../visit/sounds";
import { useVisit } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

const SHAKE_MS = 1700;
const RESULT = { in: "fellIn", straight: "fellAny", out: "safe" } as const satisfies Record<Lean, Phase>;

export default function Play({ kit, facts, mapUrl, mock }: Opened) {
  const { guide, words: all } = kit, ui = all["taj-mahal"].ui;
  const [lean, setLean] = useState<Lean>("straight");
  const shaking = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(shaking.current), []);
  const visit = useVisit({
    place: "taj-mahal", kit, first: "arrive" as Phase, asks: "why", praise: "yes",
    says: { arrive: "arrive", greet: "greet", choose: "choose", fellIn: "fellIn", fellAny: "fellAny", safe: "safe", why: "why" },
    next: { arrive: "greet", greet: "choose", fellIn: "choose", fellAny: "choose", safe: "why" },
    stage: { greet: "read", choose: "read", fellIn: "read", fellAny: "read" },
    want: (p) => (p === "shake" ? "nothing" : "talk"),
    onWords: (words): boolean => { const way = choosing(visit.phaseNow.current) ? readLean(words) : null; if (way) stand(way); return !!way; },
  });
  const { phase, go } = visit, falling = phase === "shake" || phase === "safe";

  /** The towers take this lean, the table shakes, and then we see where they land. */
  function stand(way: Lean) {
    if (!choosing(visit.phaseNow.current)) return;
    setLean(way);
    visit.act("shake"); visit.prefetch(RESULT[way]);
    rattleSound(visit.voice.muted);
    clearTimeout(shaking.current);
    shaking.current = setTimeout(() => { if (visit.phaseNow.current !== "shake") return; crashSound(visit.voice.muted); void go(RESULT[way]); }, SHAKE_MS);
  }

  return (
    <Frame visit={visit} kit={kit} begin={ui.begin} mapUrl={mapUrl} mock={mock} facts={facts} words={ui} who={guide.name}
      doing={phase === "shake" ? ui.shake : undefined} hold
      scene={<Scene guide={guide.theme} phase={phase} talking={visit.speaker as "guide" | null} label={`${ui.title}. ${ui.where}`} lean={lean} />}
      actions={<>
        {phase === "arrive" && <button onClick={() => { visit.voice.unlock(); void go("greet"); }}>{all.common.skip}</button>}
        {/* Unseen until the towers have landed: if the picture changed its size, the real Taj would seem to move. */}
        {(choosing(phase) || falling) && (["in", "straight", "out"] as const).map((way) => <button key={way} className="go tj-way" disabled={falling} style={falling ? { visibility: "hidden" } : undefined} onClick={() => stand(way)}>{ui[way]}</button>)}
        {visit.asksNow && <Answers visit={visit} label={all.common.hint}>
          <button onClick={() => visit.pick("hint")}>{ui.strong}</button>
          <button onClick={() => visit.pick("yes")}>{ui.yes}</button>
          <button onClick={() => visit.pick("hint")}>{ui.pretty}</button>
        </Answers>}
        {phase === "why" && visit.solved && <button className="go" onClick={() => go("done")}>{all.common.finish}</button>}
      </>} />
  );
}
/** The visitor may choose before the guide has finished talking, and again while the broken model is still there. */
const choosing = (p: string) => p === "greet" || p === "choose" || p === "fellIn" || p === "fellAny";
