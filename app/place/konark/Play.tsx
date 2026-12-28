"use client";
import { useRef, useState } from "react";
import { choices, hourText, nearestSpoke, readHour, sameTime, wrongHalf } from "@/lib/stories/konark";
import Answers from "../visit/Answers";
import Frame from "../visit/Frame";
import Nudge from "../visit/Nudge";
import type { Opened } from "../visit/open";
import { useVisit } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

const START = 7;

export default function Play({ kit, facts, mapUrl, mock }: Opened) {
  const { guide, words } = kit, ui = words.konark.ui;
  const [hour, setHourState] = useState(START);
  const hourNow = useRef(START);
  const [moved, setMoved] = useState(false);
  const setHour = (h: number) => { hourNow.current = h; setHourState(h); };
  const visit = useVisit({
    place: "konark", kit, first: "arrive" as Phase, asks: "why", praise: "yes",
    says: { arrive: "arrive", ready: "ready", read: "read", why: "why" }, next: { arrive: "ready" },
    want: () => "talk", stage: { read: "read" },
    // A time that is said or typed is checked here. Anything else goes to the guide.
    onWords: (words): boolean => {
      if (visit.phaseNow.current !== "read") return false;
      const said = readHour(words);
      if (said === null) return false;
      answer(sameTime(said, hourNow.current) && !wrongHalf(words, hourNow.current));
      return true;
    },
  });
  const { phase, go } = visit;

  function drop() {
    if (visit.phaseNow.current !== "ready") return;
    setHour(nearestSpoke(hourNow.current));
    visit.voice.unlock(); visit.prefetch("why"); go("read");
  }
  function answer(right: boolean) { visit.voice.unlock(); if (right) go("why"); else visit.say("off"); }

  return (
    <Frame visit={{ ...visit, again: () => { setHour(START); setMoved(false); visit.again(); } }} kit={kit} begin={ui.begin} mapUrl={mapUrl} mock={mock} facts={facts} words={ui} who={guide.name}
      scene={<Scene who={guide.theme} phase={phase} talking={visit.speaker as "guide" | null} label={`${ui.title}. ${ui.where}`} sunLabel={ui.sun}
        hour={hour} ends={[ui.dawn, ui.dusk]} hourText={hourText(hour, ui)} onHour={(h) => { setMoved(true); setHour(h); }} onDrop={drop} />}
      actions={<>
        {phase === "arrive" && <button onClick={() => { visit.voice.unlock(); go("ready"); }}>{words.common.skip}</button>}
        {phase === "ready" && <>
          <Nudge on={visit.yourTurn && !moved}><button className={moved ? "" : "go"} onClick={() => { visit.voice.stop(); setMoved(true); setHour(hour >= 18 ? 6 : nearestSpoke(hour + 3)); }}>{ui.move}</button></Nudge>
          <Nudge on={visit.yourTurn && moved}><button className={moved ? "go" : ""} onClick={drop}>{ui.drop}</button></Nudge>
        </>}
        {phase === "read" && <Answers visit={visit} label={words.common.hint}>{choices(hour).map((h) => <button key={h} onClick={() => answer(h === hour)}>{hourText(h, ui)}</button>)}</Answers>}
        {visit.asksNow && <Answers visit={visit} label={words.common.hint}>
          <button onClick={() => visit.pick("turns")}>{ui.turns}</button>
          <button onClick={() => visit.pick("yes")}>{ui.yes}</button>
          <button onClick={() => visit.pick("colour")}>{ui.colour}</button>
        </Answers>}
        {phase === "why" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("done")}>{words.common.finish}</button></Nudge>}
      </>} />
  );
}
