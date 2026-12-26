"use client";
import { COMMON } from "@/lib/stories/common";
import { asksWay, FACTS, readTurn, ROUTE, UI, type DaulatabadLanguage, type DaulatabadLine, type Way } from "@/lib/stories/daulatabad";
import Frame, { type Fact } from "../visit/Frame";
import { useVisit, type Lines } from "../visit/useVisit";
import Scene from "./Scene";
import type { Phase } from "./scene-types";

type Props = { lines: Lines<DaulatabadLanguage, DaulatabadLine>; languages: DaulatabadLanguage[]; facts: Fact[]; mapUrl: string; mock: boolean };
const TURNS: Phase[] = ["turn1", "turn2", "turn3", "turn4"], WALLS: Phase[] = ["wall1", "wall2", "wall3", "wall4"];
/** What comes next by itself. A dead end sends the visitor back one turn. */
const NEXT: Partial<Record<Phase, Phase>> = { greet: "job", job: "turn1", wall1: "turn1", wall2: "turn1", wall3: "turn2", wall4: "turn3", light: "why" };

export default function Play({ lines, languages, facts, mapUrl, mock }: Props) {
  const visit = useVisit<Phase, DaulatabadLanguage, DaulatabadLine>({
    place: "daulatabad", languages, lines, first: "greet", asks: "why", praise: "yes",
    says: {
      greet: "greet", job: "job", turn1: "clue1", turn2: "clue2", turn3: "clue3", turn4: "clue4",
      wall1: "wall", wall2: "wall", wall3: "wall", wall4: "wall", light: "light", why: "why",
    },
    next: NEXT,
    want: () => "talk",
    stage: { turn1: "read", turn2: "read", turn3: "read", turn4: "read" },
    repeats: (p) => TURNS.includes(p as Phase),
    // "Left" or "right" is understood here, in any language. Anything else goes to Tukaram.
    onWords: (words) => {
      const p = visit.phaseNow.current, way = p === "why" || p === "light" ? null : readTurn(words);
      if (!way) {
        if (!TURNS.includes(p as Phase) || !asksWay(words)) return false;
        visit.say(`clue${TURNS.indexOf(p as Phase) + 1}` as DaulatabadLine);
        return true;
      }
      // Said before the clue was heard: go to the clue. It must not count as a guess.
      if (TURNS.includes(p as Phase)) choose(way); else if (NEXT[p as Phase]) visit.go(NEXT[p as Phase]!);
      return true;
    },
  });
  const { language, phase, go } = visit;
  const t = (k: keyof typeof UI) => UI[k][language];
  const turn = TURNS.indexOf(phase as Phase), onward = phase !== "light" && NEXT[phase as Phase];

  function choose(way: Way) {
    const at = TURNS.indexOf(visit.phaseNow.current as Phase);
    if (at < 0 || visit.settling) return;
    visit.voice.unlock();
    void go(way === ROUTE[at] ? TURNS[at + 1] ?? "light" : WALLS[at]);
  }

  return (
    <Frame visit={visit} begin={UI.begin} mapUrl={mapUrl} mock={mock}
      words={{ title: t("title"), where: t("where"), thinking: t("thinking"), type: t("type"), stamp: t("stamp"), invented: t("invented"), mic: turn >= 0 ? t("mic") : undefined }}
      who={t("guide")}
      facts={facts.map((f) => ({ ...f, local: language === "en-IN" ? undefined : FACTS[f.id]?.[language] }))}
      scene={<Scene phase={phase} talking={visit.speaker as "guide" | null} label={`${t("title")}. ${t("where")}`} onWay={choose} />}
      actions={<>
        {onward && <button className="go" onClick={() => { visit.voice.unlock(); go(onward); }}>{phase === "greet" || phase === "job" ? t("start") : t("back")}</button>}
        {turn >= 0 && <>
          <button className="go" onClick={() => choose("left")}><span aria-hidden="true">← </span>{t("left")}</button>
          <button className="go" onClick={() => choose("right")}>{t("right")}<span aria-hidden="true"> →</span></button>
          <button onClick={() => { visit.voice.unlock(); visit.say(`clue${turn + 1}` as DaulatabadLine); }}>{t("repeat")}</button>
        </>}
        {visit.asksNow && <>
          <button onClick={() => visit.pick("hint")}>{t("short")}</button>
          <button onClick={() => visit.pick("yes")}>{t("yes")}</button>
          <button onClick={() => visit.pick("hint")}>{t("cool")}</button>
        </>}
        {phase === "why" && visit.solved && <button className="go" onClick={() => go("done")}>{COMMON.finish[language]}</button>}
      </>} />
  );
}
