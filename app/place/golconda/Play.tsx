"use client";
import { useEffect } from "react";
import type { Content, Kit } from "@/lib/content";
import type { Language } from "@/lib/languages";
import type { SignedLine } from "@/lib/story";
import { saysYes } from "@/lib/stories/choice";
import Frame, { type Fact } from "../visit/Frame";
import { clapSound } from "../visit/sounds";
import { useVisit, type Lines } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

type LineId = keyof Content["golconda"]["lines"];
type Props = { kit: Kit; facts: Fact[]; mapUrl: string; mock: boolean };

export default function Play({ kit, facts, mapUrl, mock }: Props) {
  const { language, guide, words } = kit, ui = words.golconda.ui;
  const lines = Object.fromEntries(Object.keys(words.golconda.lines).map((id) => [id, kit.lines[`golconda-${id}`]])) as Record<LineId, SignedLine>;
  const visit = useVisit<Phase, Language, LineId>({
    place: "golconda", kit, languages: [language], lines: { [language]: lines } as Lines<Language, LineId>, first: "arrive", asks: "top", praise: "yes",
    says: { arrive: "arrive", imagine: "imagine", messenger: "messenger", road: "road", fail: "fail", dome: "dome", top: "why" },
    next: { arrive: "imagine", imagine: "messenger", messenger: "road" },
    want: (p) => claps(p) ? "clap" : p === "clapRoad" || p === "clapDome" ? "nothing" : "talk",
    onClap: clap,
    onWords: underDome,
  });
  const { phase, go } = visit;

  // The tap on the map already started the visit. A page opened from a link has had no tap yet, so the browser would block the voice.
  useEffect(() => {
    if (!navigator.userActivation?.hasBeenActive) return;
    const start = setTimeout(() => visit.begin(language), 50);
    return () => clearTimeout(start);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** "Shall we try under that dome?" A yes takes them there. Everything else goes to the guide. */
  function underDome(said: string): boolean {
    if (visit.phaseNow.current !== "fail" || !saysYes(said)) return false;
    void go("dome"); return true;
  }
  function clap() {
    const p = visit.phaseNow.current;
    // Clapping before the messenger has finished is fine. It just skips ahead.
    if (!claps(p)) return;
    visit.act(p === "dome" ? "clapDome" : "clapRoad");
    visit.prefetch(p === "dome" ? "why" : "fail");
    clapSound(visit.voice.muted, p === "dome");
  }

  return (
    <Frame visit={visit} kit={kit} begin={{ [language]: ui.begin } as Record<Language, string>} mapUrl={mapUrl} mock={mock}
      words={{ title: ui.title, where: ui.where, thinking: words.common.thinking, type: words.common.type, stamp: ui.stamp, invented: ui.invented, mic: claps(phase) ? ui.micClap : undefined }}
      who={visit.line?.who === "messenger" && !visit.status ? ui.runner : guide.name}
      doing={phase === "clapRoad" ? ui.scatter : phase === "clapDome" ? ui.climbing : undefined}
      facts={facts.map((f) => ({ ...f, local: words.golconda.facts[f.id as keyof Content["golconda"]["facts"]] }))}
      scene={<Scene who={guide.theme} phase={phase} talking={visit.speaker as "guide" | "messenger" | null} label={`${ui.title}. ${ui.where}`} domeLabel={ui.goDome}
        onDome={() => { visit.voice.unlock(); go("dome"); }} onScattered={() => go("fail")} onLit={() => go("top")} />}
      actions={<>
        {(phase === "arrive" || phase === "imagine") && <button onClick={() => { visit.voice.unlock(); go(phase === "arrive" ? "imagine" : "messenger"); }}>{words.common.skip}</button>}
        {claps(phase) && <button className="go" onClick={clap}>{ui.clap}</button>}
        {phase === "fail" && <button className="go" onClick={() => { visit.voice.unlock(); go("dome"); }}>{ui.goDome}</button>}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("louder")}>{ui.louder}</button>
          <button onClick={() => visit.pick("yes")}>{ui.dome}</button>
          <button onClick={() => visit.pick("wind")}>{ui.wind}</button>
        </>}
        {phase === "top" && visit.solved && <button className="go" onClick={() => go("done")}>{words.common.finish}</button>}
      </>} />
  );
}
const claps = (p: string) => p === "messenger" || p === "road" || p === "dome";
