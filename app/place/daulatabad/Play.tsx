"use client";
import { asksWay, readTurn, ROUTE, type Way } from "@/lib/stories/daulatabad";
import Answers from "../visit/Answers";
import Frame from "../visit/Frame";
import Nudge from "../visit/Nudge";
import type { Opened } from "../visit/open";
import { useVisit } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

const TURNS: Phase[] = ["turn1", "turn2", "turn3", "turn4"], WALLS: Phase[] = ["wall1", "wall2", "wall3", "wall4"];
/** What comes next by itself. A dead end sends the visitor back one turn. */
const NEXT: Partial<Record<Phase, Phase>> = { arrive: "greet", greet: "job", job: "turn1", wall1: "turn1", wall2: "turn1", wall3: "turn2", wall4: "turn3", light: "why" };

const clue = (turn: number) => `clue${turn + 1}` as "clue1" | "clue2" | "clue3" | "clue4";

export default function Play({ kit, facts, mapUrl, mock }: Opened) {
  const { guide, words: all } = kit, ui = all.daulatabad.ui;
  const visit = useVisit({
    place: "daulatabad", kit, first: "arrive" as Phase, asks: "why", praise: "yes",
    says: {
      arrive: "arrive", greet: "greet", job: "job", turn1: "clue1", turn2: "clue2", turn3: "clue3", turn4: "clue4",
      wall1: "wall", wall2: "wall", wall3: "wall", wall4: "wall", light: "light", why: "why",
    },
    next: NEXT,
    want: () => "talk",
    stage: { turn1: "read", turn2: "read", turn3: "read", turn4: "read" },
    repeats: (p) => TURNS.includes(p as Phase),
    // "Left" or "right" is understood here, in any language. Anything else goes to the guide.
    onWords: (words): boolean => {
      const p = visit.phaseNow.current, way = p === "why" || p === "light" ? null : readTurn(words);
      if (!way) {
        if (!TURNS.includes(p as Phase) || !asksWay(words)) return false;
        visit.say(clue(TURNS.indexOf(p as Phase)));
        return true;
      }
      // Said before the clue was heard: go to the clue. It must not count as a guess.
      if (TURNS.includes(p as Phase)) choose(way); else if (NEXT[p as Phase]) visit.go(NEXT[p as Phase]!);
      return true;
    },
  });
  const { phase, go } = visit;
  const turn = TURNS.indexOf(phase as Phase), onward = phase !== "light" && NEXT[phase as Phase];

  function choose(way: Way) {
    const at = TURNS.indexOf(visit.phaseNow.current as Phase);
    if (at < 0 || visit.settling) return;
    visit.voice.unlock();
    void go(way === ROUTE[at] ? TURNS[at + 1] ?? "light" : WALLS[at]);
  }

  return (
    <Frame visit={visit} kit={kit} begin={ui.begin} mapUrl={mapUrl} mock={mock} facts={facts}
      words={{ ...ui, mic: turn >= 0 ? ui.mic : undefined }}
      who={guide.name}
      scene={<Scene who={guide.theme} phase={phase} talking={visit.speaker as "guide" | null} label={`${ui.title}. ${ui.where}`} onWay={choose} />}
      actions={<>
        {onward && <Nudge on={phase.startsWith("wall") ? !visit.settling : visit.yourTurn && phase !== "arrive"}><button className={phase === "arrive" ? "" : "go"} onClick={() => { visit.voice.unlock(); go(onward); }}>{phase === "arrive" ? all.common.skip : phase === "greet" || phase === "job" ? ui.start : ui.back}</button></Nudge>}
        {turn >= 0 && <>
          <button className="go" onClick={() => choose("left")}><span aria-hidden="true">← </span>{ui.left}</button>
          <button className="go" onClick={() => choose("right")}>{ui.right}<span aria-hidden="true"> →</span></button>
          <button onClick={() => { visit.voice.unlock(); visit.say(clue(turn)); }}>{ui.repeat}</button>
        </>}
        {visit.asksNow && <Answers visit={visit} label={all.common.hint}>
          <button onClick={() => visit.pick("hint")}>{ui.short}</button>
          <button onClick={() => visit.pick("yes")}>{ui.yes}</button>
          <button onClick={() => visit.pick("hint")}>{ui.cool}</button>
        </Answers>}
        {phase === "why" && visit.solved && <Nudge on={visit.yourTurn}><button className="go" onClick={() => go("done")}>{all.common.finish}</button></Nudge>}
      </>} />
  );
}
