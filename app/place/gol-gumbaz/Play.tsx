"use client";
import { COMMON } from "@/lib/stories/common";
import { FACTS, UI, type GumbazLanguage, type GumbazLine } from "@/lib/stories/gol-gumbaz";
import Frame, { type Fact } from "../visit/Frame";
import { shoutSound, whisperSound } from "../visit/sounds";
import { useVisit, type Lines } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

type Props = { lines: Lines<GumbazLanguage, GumbazLine>; languages: GumbazLanguage[]; facts: Fact[]; mapUrl: string; mock: boolean };

export default function Play({ lines, languages, facts, mapUrl, mock }: Props) {
  const visit = useVisit<Phase, GumbazLanguage, GumbazLine>({
    place: "gol-gumbaz", languages, lines, first: "ready", asks: "why", praise: "yes",
    says: { ready: "ready", heard: "heard", why: "why" },
    next: { heard: "why" },
    want: (p) => p === "ready" ? "whisper" : p === "shout" || p === "whisper" ? "nothing" : "talk",
    onWhisper: whisper, onShout: shout,
    stage: { heard: "after" },
  });
  const { language, phase, go } = visit;
  const t = (k: keyof typeof UI) => UI[k][language];

  function whisper() {
    if (visit.phaseNow.current !== "ready") return;
    visit.act("whisper"); visit.prefetch("heard"); visit.prefetch("why");
    whisperSound(visit.voice.muted);
  }
  function shout() {
    if (visit.phaseNow.current !== "ready") return;
    visit.act("shout"); visit.prefetch("shout");
    shoutSound(visit.voice.muted);
  }
  // After a shout the visitor is back at the wall, and Fatima says what happened instead of her welcome.
  function jumbled() { visit.act("ready"); visit.say("shout"); }

  return (
    <Frame visit={visit} begin={UI.begin} mapUrl={mapUrl} mock={mock}
      words={{ title: t("title"), where: t("where"), thinking: t("thinking"), type: t("type"), stamp: t("stamp"), invented: t("invented"), mic: phase === "ready" ? t("mic") : undefined }}
      who={visit.line?.who === "friend" && !visit.status ? t("friend") : t("guide")}
      doing={phase === "whisper" ? t("running") : phase === "shout" ? t("jumble") : undefined}
      facts={facts.map((f) => ({ ...f, local: language === "en-IN" ? undefined : FACTS[f.id]?.[language] }))}
      scene={<Scene phase={phase} talking={visit.speaker as "guide" | "friend" | null} label={`${t("title")}. ${t("where")}`} onJumbled={jumbled} onHeard={() => go("heard")} />}
      actions={<>
        {phase === "ready" && <><button className="go" onClick={whisper}>{t("whisper")}</button><button onClick={shout}>{t("shout")}</button></>}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("middle")}>{t("middle")}</button>
          <button onClick={() => visit.pick("yes")}>{t("yes")}</button>
          <button onClick={() => visit.pick("pipe")}>{t("pipe")}</button>
        </>}
        {phase === "why" && visit.solved && <button className="go" onClick={() => go("done")}>{COMMON.finish[language]}</button>}
      </>} />
  );
}
