"use client";
// The first screen: tap a guide. They step forward, join their hands, bow, and say hello.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LineOf } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { useVoice } from "@/lib/voice/useVoice";
import Figure, { type Pose } from "../guide/Figure";
import "./start.css";

export type Card = { language: Language; tag: string; own: string; name: string; theme: string; title: string; start: { choose: string; go: string; invented: string }; hello: LineOf };
/** The bow, in milliseconds after the tap. They speak at the end. */
const BOW: [number, Pose][] = [[350, "palms"], [800, "bow"], [1450, "palms"]], SPEAK = 1950;

export default function Start({ cards, ready, place }: { cards: Card[]; ready: Language | null; /** From a shared link: go there, not to the map. */ place?: string }) {
  const [chosen, setChosen] = useState(cards.find((c) => c.language === ready) ?? null);
  const [turn, setTurn] = useState(0);
  const [pose, setPose] = useState<Pose>("rest");
  const [settling, setSettling] = useState(false); // the start button appears under the finger, so a double tap must not press it
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const v = useVoice({ place: "map", want: "nothing", onClap() {}, onSpeechStart() {}, onSpeech() {}, onSpeechFailed() {} });
  const stop = () => timers.current.forEach(clearTimeout);
  useEffect(() => stop, []);
  // With many guides the small row scrolls sideways, so the chosen one is brought into view.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = row.current, card = box?.querySelector("[aria-pressed=true]");
    if (box && card) { const a = card.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
  }, [chosen]);
  useEffect(() => { document.documentElement.lang = chosen?.tag ?? "en"; if (chosen) document.title = chosen.title; }, [chosen]);

  function choose(c: Card) {
    stop(); v.stop(); v.unlock(); v.prefetch(c.hello);
    setChosen(c); setTurn((n) => n + 1); setSettling(true); const free = setTimeout(() => setSettling(false), 600); timers.current = [free];
    // Private windows may refuse. The language is also in every address.
    document.cookie = `kmi-guide=${c.tag}; path=/; max-age=31536000; samesite=lax`;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPose("palms"); void v.say(c.hello); return; }
    setPose("rest");
    timers.current = [free, ...BOW.map(([ms, p]) => setTimeout(() => setPose(p), ms)), setTimeout(() => { void v.say(c.hello).then((how) => { if (how === "done") setPose("rest"); }); }, SPEAK)];
  }

  return (
    <main className="st framed" data-theme={chosen?.theme} data-chosen={!!chosen} data-settling={settling} lang={chosen?.tag}>
      {chosen && (
        <section className="st-stage">
          <h1>{chosen.title}</h1>
          <svg key={`${chosen.tag}${turn}`} className={turn ? "st-guide st-forward" : "st-guide"} viewBox="-60 -126 120 134" aria-hidden="true">
            <ellipse cy="2" rx="34" ry="5" fill="var(--wave)" /><Figure who={chosen.theme} pose={pose} talking={v.state === "speaking"} />
          </svg>
          <div className="st-say">
            <p className="st-line" aria-live="polite">{chosen.hello.text}</p>
            <Link className="go" href={`${place ? `/place/${place}` : "/map"}?lang=${chosen.tag}`}>{chosen.start.go}</Link>
            <p className="st-note">{chosen.start.invented}</p>
          </div>
        </section>
      )}
      {/* Nobody has chosen a language yet, so the name of this group is said in all of them. */}
      <div ref={row} className="st-cards" role="group" aria-label={chosen ? chosen.start.choose : cards.map((c) => c.start.choose).join(". ")}>
        {cards.map((c) => (
          <button key={c.tag} lang={c.tag} data-theme={c.theme} aria-pressed={c === chosen} aria-label={`${c.own}, ${c.name}`} onClick={() => choose(c)}>
            <svg viewBox="-46 -128 92 134" aria-hidden="true"><path d="M-40 6V-78Q-40-124 0-124Q40-124 40-78V6z" fill="var(--ground)" stroke="#34102f" strokeWidth="3" /><Figure who={c.theme} /></svg>
            <span>{c.own}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
