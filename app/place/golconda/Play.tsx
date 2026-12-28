"use client";
import { saysYes } from "@/lib/stories/choice";
import Answers from "../visit/Answers";
import Frame from "../visit/Frame";
import Nudge from "../visit/Nudge";
import type { Opened } from "../visit/open";
import { clapSound } from "../visit/sounds";
import { useVisit } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

export default function Play({ kit, facts, mapUrl, mock }: Opened) {
  const { guide, words } = kit, ui = words.golconda.ui;
  const visit = useVisit({
    place: "golconda", kit, first: "arrive" as Phase, asks: "top", praise: "yes",
    says: { arrive: "arrive", imagine: "imagine", messenger: "messenger", road: "road", fail: "fail", dome: "dome", top: "why" },
    next: { arrive: "imagine", imagine: "messenger", messenger: "road" },
    want: (p) => claps(p) ? "clap" : p === "clapRoad" || p === "clapDome" ? "nothing" : "talk",
    onClap: clap,
    onWords: underDome,
  });
  const { phase, go } = visit;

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
    <Frame visit={visit} kit={kit} begin={ui.begin} mapUrl={mapUrl} mock={mock} facts={facts}
      words={{ ...ui, mic: claps(phase) ? ui.micClap : undefined }}
      who={visit.line?.who === "second" && !visit.status ? ui.runner : guide.name}
      doing={phase === "clapRoad" ? ui.scatter : phase === "clapDome" ? ui.climbing : undefined}
      scene={<Scene who={guide.theme} phase={phase} talking={visit.speaker as "guide" | "second" | null} label={`${ui.title}. ${ui.where}`} domeLabel={ui.goDome} seconds={ui.seconds}
        onDome={() => { visit.voice.unlock(); go("dome"); }} onScattered={() => go("fail")} onLit={() => go("top")} />}
      actions={<>
        {(phase === "arrive" || phase === "imagine") && <button onClick={() => { visit.voice.unlock(); go(phase === "arrive" ? "imagine" : "messenger"); }}>{words.common.skip}</button>}
        {claps(phase) && <Nudge on={visit.yourTurn}><button className="go" onClick={clap}>{ui.clap}</button></Nudge>}
        {phase === "fail" && <Nudge on={visit.yourTurn}><button className="go" onClick={() => { visit.voice.unlock(); go("dome"); }}>{ui.goDome}</button></Nudge>}
        {visit.asksNow && <Answers visit={visit} label={words.common.hint}>
          <button onClick={() => visit.pick("louder")}>{ui.louder}</button>
          <button onClick={() => visit.pick("yes")}>{ui.dome}</button>
          <button onClick={() => visit.pick("wind")}>{ui.wind}</button>
        </Answers>}
        {phase === "top" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("done")}>{words.common.finish}</button></Nudge>}
      </>} />
  );
}
const claps = (p: string) => p === "messenger" || p === "road" || p === "dome";
