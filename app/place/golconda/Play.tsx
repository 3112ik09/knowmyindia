"use client";
import { FACTS, UI, type GolcondaLanguage, type LineId } from "@/lib/stories/golconda";
import { COMMON } from "@/lib/stories/common";
import Frame, { type Fact } from "../visit/Frame";
import { clapSound } from "../visit/sounds";
import { useVisit, type Lines } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

type Props = { lines: Lines<GolcondaLanguage, LineId>; languages: GolcondaLanguage[]; facts: Fact[]; mapUrl: string; mock: boolean };

export default function Play({ lines, languages, facts, mapUrl, mock }: Props) {
  const visit = useVisit<Phase, GolcondaLanguage, LineId>({
    place: "golconda", languages, lines, first: "messenger", asks: "top", praise: "yes",
    says: { messenger: "messenger", road: "road", fail: "fail", dome: "dome", top: "why" },
    next: { messenger: "road" },
    want: (p) => p === "messenger" || p === "road" || p === "dome" ? "clap" : p === "clapRoad" || p === "clapDome" ? "nothing" : "talk",
    onClap: clap,
  });
  const { language, phase, go } = visit;
  const t = (k: keyof typeof UI) => UI[k][language];

  function clap() {
    const p = visit.phaseNow.current;
    // Clapping before the messenger has finished is fine. It just skips ahead.
    if (p !== "messenger" && p !== "road" && p !== "dome") return;
    visit.act(p === "dome" ? "clapDome" : "clapRoad");
    visit.prefetch(p === "dome" ? "why" : "fail");
    clapSound(visit.voice.muted, p === "dome");
  }

  return (
    <Frame visit={visit} begin={UI.begin} mapUrl={mapUrl} mock={mock}
      words={{ title: t("title"), where: t("where"), thinking: t("thinking"), type: t("type"), stamp: t("stamp"), invented: t("invented"), mic: phase === "messenger" || phase === "road" || phase === "dome" ? t("micClap") : undefined }}
      who={visit.line?.who === "messenger" && !visit.status ? t("runner") : t("bashir")}
      doing={phase === "clapRoad" ? t("scatter") : phase === "clapDome" ? t("climbing") : undefined}
      facts={facts.map((f) => ({ ...f, local: language === "en-IN" ? undefined : FACTS[f.id]?.[language] }))}
      scene={<Scene phase={phase} talking={visit.speaker as "guide" | "messenger" | null} label={`${t("title")}. ${t("where")}`} domeLabel={t("goDome")}
        onDome={() => { visit.voice.unlock(); go("dome"); }} onScattered={() => go("fail")} onLit={() => go("top")} />}
      actions={<>
        {(phase === "messenger" || phase === "road" || phase === "dome") && <button className="go" onClick={clap}>{t("clap")}</button>}
        {phase === "fail" && <button className="go" onClick={() => { visit.voice.unlock(); go("dome"); }}>{t("goDome")}</button>}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("louder")}>{t("louder")}</button>
          <button onClick={() => visit.pick("yes")}>{t("dome")}</button>
          <button onClick={() => visit.pick("wind")}>{t("wind")}</button>
        </>}
        {phase === "top" && visit.solved && <button className="go" onClick={() => go("done")}>{COMMON.finish[language]}</button>}
      </>} />
  );
}
