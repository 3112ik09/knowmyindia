"use client";
import Answers from "../visit/Answers";
import Frame from "../visit/Frame";
import Nudge from "../visit/Nudge";
import type { Opened } from "../visit/open";
import { shoutSound, whisperSound } from "../visit/sounds";
import { useVisit } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

export default function Play({ kit, facts, mapUrl, mock }: Opened) {
  const { guide, words } = kit, ui = words["gol-gumbaz"].ui;
  const visit = useVisit({
    place: "gol-gumbaz", kit, first: "arrive" as Phase, asks: "why", praise: "yes",
    says: { arrive: "arrive", ready: "ready", heard: "heard", why: "why" },
    next: { arrive: "ready", heard: "why" },
    want: (p) => p === "ready" ? "whisper" : p === "shout" || p === "whisper" ? "nothing" : "talk",
    onWhisper: whisper, onShout: shout,
    stage: { heard: "after" },
  });
  const { phase, go } = visit;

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
  // After a shout the visitor is back at the wall, and the guide says what happened instead of the welcome.
  function jumbled() { visit.act("ready"); visit.say("shout"); }

  return (
    <Frame visit={visit} kit={kit} begin={ui.begin} mapUrl={mapUrl} mock={mock} facts={facts}
      words={{ ...ui, mic: phase === "ready" ? ui.mic : undefined }}
      who={visit.line?.who === "second" && !visit.status ? ui.friend : guide.name}
      doing={phase === "whisper" ? ui.running : phase === "shout" ? ui.jumble : undefined}
      scene={<Scene who={guide.theme} phase={phase} talking={visit.speaker as "guide" | "second" | null} label={`${ui.title}. ${ui.where}`} onJumbled={jumbled} onHeard={() => go("heard")} />}
      actions={<>
        {phase === "arrive" && <button onClick={() => { visit.voice.unlock(); go("ready"); }}>{words.common.skip}</button>}
        {phase === "ready" && <><Nudge on={visit.yourTurn}><button className="go" onClick={whisper}>{ui.whisper}</button></Nudge><button onClick={shout}>{ui.shout}</button></>}
        {visit.asksNow && <Answers visit={visit} label={words.common.hint}>
          <button onClick={() => visit.pick("middle")}>{ui.middle}</button>
          <button onClick={() => visit.pick("yes")}>{ui.yes}</button>
          <button onClick={() => visit.pick("pipe")}>{ui.pipe}</button>
        </Answers>}
        {phase === "why" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("done")}>{words.common.finish}</button></Nudge>}
      </>} />
  );
}
