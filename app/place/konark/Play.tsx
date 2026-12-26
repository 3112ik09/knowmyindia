"use client";
import { useRef, useState } from "react";
import { COMMON } from "@/lib/stories/common";
import { choices, FACTS, hourText, nearestSpoke, readHour, sameTime, UI, type KonarkLanguage, type KonarkLine } from "@/lib/stories/konark";
import Frame, { type Fact } from "../visit/Frame";
import { useVisit, type Lines } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

type Props = { lines: Lines<KonarkLanguage, KonarkLine>; languages: KonarkLanguage[]; facts: Fact[]; mapUrl: string; mock: boolean };
const START = 7;

export default function Play({ lines, languages, facts, mapUrl, mock }: Props) {
  const [hour, setHourState] = useState(START);
  const hourNow = useRef(START);
  const [moved, setMoved] = useState(false);
  const setHour = (h: number) => { hourNow.current = h; setHourState(h); };
  const visit = useVisit<Phase, KonarkLanguage, KonarkLine>({
    place: "konark", languages, lines, first: "ready", asks: "why", praise: "yes",
    says: { ready: "ready", read: "read", why: "why" }, next: {},
    want: () => "talk", stage: { read: "read" },
    // A time that is said or typed is checked here. Anything else goes to Madhav.
    onWords: (words) => {
      if (visit.phaseNow.current !== "read") return false;
      const said = readHour(words);
      if (said === null) return false;
      answer(sameTime(said, hourNow.current));
      return true;
    },
  });
  const { language, phase, go } = visit;
  const t = (k: keyof typeof UI) => UI[k][language];

  function drop() {
    if (visit.phaseNow.current !== "ready") return;
    setHour(nearestSpoke(hourNow.current));
    visit.voice.unlock(); visit.prefetch("why"); go("read");
  }
  function answer(right: boolean) { visit.voice.unlock(); if (right) go("why"); else visit.say("off"); }

  return (
    <Frame visit={{ ...visit, again: () => { setHour(START); setMoved(false); visit.again(); } }} begin={UI.begin} mapUrl={mapUrl} mock={mock}
      words={{ title: t("title"), where: t("where"), thinking: t("thinking"), type: t("type"), stamp: t("stamp"), invented: t("invented") }}
      who={t("guide")}
      facts={facts.map((f) => ({ ...f, local: language === "en-IN" ? undefined : FACTS[f.id]?.[language] }))}
      scene={<Scene phase={phase} talking={visit.speaker as "guide" | null} label={`${t("title")}. ${t("where")}`} sunLabel={t("sun")}
        hour={hour} ends={[t("dawn"), t("dusk")]} hourText={hourText(hour, language)} onHour={(h) => { setMoved(true); setHour(h); }} onDrop={drop} />}
      actions={<>
        {phase === "ready" && <>
          <button className={moved ? "" : "go"} onClick={() => { visit.voice.stop(); setMoved(true); setHour(hour >= 18 ? 6 : nearestSpoke(hour + 3)); }}>{t("move")}</button>
          <button className={moved ? "go" : ""} onClick={drop}>{t("drop")}</button>
        </>}
        {phase === "read" && choices(hour).map((h) => <button key={h} onClick={() => answer(h === hour)}>{hourText(h, language)}</button>)}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("turns")}>{t("turns")}</button>
          <button onClick={() => visit.pick("yes")}>{t("yes")}</button>
          <button onClick={() => visit.pick("colour")}>{t("colour")}</button>
        </>}
        {phase === "why" && visit.solved && <button className="go" onClick={() => go("done")}>{COMMON.finish[language]}</button>}
      </>} />
  );
}
