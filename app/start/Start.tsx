"use client";
// The first page: the welcome, and then the guides. Tap a guide. They step forward, join their hands, bow, and say hello.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { LineOf } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { useVoice } from "@/lib/voice/useVoice";
import Monument from "../map/Monuments";
import Figure, { type Pose } from "../guide/Figure";
import { Stack, useTurns } from "./Turns";
import Powered from "../sarvam/Powered";
import Welcome from "./Welcome";
import "./start.css";

export type Card = { language: Language; tag: string; own: string; name: string; theme: string; title: string; start: { choose: string; line: string; pick: string; go: string; invented: string }; hello: LineOf };
/** The bow, in milliseconds after the tap. They speak at the end. */
const BOW: [number, Pose][] = [[350, "palms"], [800, "bow"], [1450, "palms"]], SPEAK = 1950;
/** Before anyone is chosen, one guide at a time waves. */
const EACH = 4000;
/** The guides have an address of their own, so Back, Forward and a refresh work. */
const GUIDES = "/?guides";
/** A second tap of a double tap must not choose the guide who has just come under the finger. */
const LANDING = 450;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The finished places, in the order they stand. On a phone the odd ones stand behind. */
const SKY = <div className="st-sky" aria-hidden="true">{["daulatabad", "hawa-mahal", "gol-gumbaz", "hampi", "golconda", "konark"].map((id) => <span key={id}><Monument id={id} lit={false} /></span>)}</div>;

export default function Start({ cards, ready, first, path, welcome }: { cards: Card[]; ready: Language | null; /** The tag of the browser's language. */ first: string; /** From a shared link: go there first. */ path?: string; /** The six places in the browser's language, if this address opens with the welcome. */ welcome?: Record<string, string> }) {
  const asked = useSearchParams().has("guides"), view = welcome && !asked ? "welcome" : "guides";
  const [chosen, setChosen] = useState(cards.find((c) => c.language === ready) ?? null);
  const [beat, setBeat] = useState(-1); // nobody waves until they are all there
  const now = beat < 0 ? null : cards[(cards.findIndex((c) => c.tag === first) + beat) % cards.length];
  // Each view is made when it is first needed and then kept, so going back shows it as it was left.
  const [made, setMade] = useState({ welcome: view === "welcome", guides: view === "guides", from: view, moved: false });
  if (made.from !== view) setMade({ welcome: true, guides: true, from: view, moved: true });
  const home = useRef<HTMLElement>(null), landed = useRef(0);
  const { turns, now: speaks } = useTurns(cards, first, view === "guides" && !chosen);
  const [turn, setTurn] = useState(0);
  const [pose, setPose] = useState<Pose>("rest");
  const [settling, setSettling] = useState(false); // the start button appears under the finger, so a double tap must not press it
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const v = useVoice({ place: "map", want: "nothing", onClap() {}, onSpeechStart() {}, onSpeech() {}, onSpeechFailed() {} });
  const stop = () => timers.current.forEach(clearTimeout);
  useEffect(() => stop, []);
  useEffect(() => {
    if (chosen || view !== "guides" || still()) return;
    const go = setTimeout(() => setBeat((b) => b + 1), 900), next = setInterval(() => { if (!document.hidden) setBeat((b) => b + 1); }, EACH);
    return () => { clearTimeout(go); clearInterval(next); };
  }, [chosen, view]);
  useEffect(() => { document.documentElement.lang = (view === "guides" && chosen?.tag) || "en"; if (chosen) document.title = chosen.title; }, [chosen, view]);
  // After a move, the keyboard and a screen reader carry on from what has come into view.
  useLayoutEffect(() => {
    if (!made.moved) return;
    landed.current = performance.now();
    window.scrollTo({ top: 0, behavior: "instant" });
    home.current?.querySelector<HTMLElement>(view === "welcome" ? ".wl-pick" : ".st .go, .st-cards")?.focus({ preventScroll: true });
    if (view === "welcome") { stop(); v.stop(); setPose("rest"); }
  }, [view, made.moved]); // eslint-disable-line react-hooks/exhaustive-deps
  // With many guides the small row scrolls sideways, so the chosen one is brought into view.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = row.current, card = box?.querySelector("[aria-pressed=true]");
    if (box && card) { const a = card.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
  }, [chosen]);

  /** The view moves on this page. Without JavaScript the link opens the same address. */
  function toGuides(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (!new URLSearchParams(location.search).has("guides")) window.history.pushState(null, "", GUIDES);
  }

  function choose(c: Card) {
    if (performance.now() - landed.current < LANDING) return;
    stop(); v.stop(); v.unlock(); v.prefetch(c.hello);
    setChosen(c); setTurn((n) => n + 1); setSettling(true); const free = setTimeout(() => setSettling(false), 600); timers.current = [free];
    // Private windows may refuse. The language is also in every address.
    document.cookie = `kmi-guide=${c.tag}; path=/; max-age=31536000; samesite=lax`;
    if (still()) { setPose("palms"); void v.say(c.hello); return; }
    setPose("rest");
    timers.current = [free, ...BOW.map(([ms, p]) => setTimeout(() => setPose(p), ms)), setTimeout(() => { void v.say(c.hello).then((how) => { if (how === "done") setPose("rest"); }); }, SPEAK)];
  }

  return (
    <main ref={home} className="home framed" data-view={view} data-moved={made.moved} data-theme={view === "guides" ? chosen?.theme : undefined}>
      {made.welcome && welcome && <Welcome words={cards.map((c) => ({ tag: c.tag, line: c.start.line, pick: c.start.pick }))} names={welcome} first={first} title={cards.find((c) => c.tag === "en")!.title} on={view === "welcome"} muted={v.muted} href={GUIDES} onPick={toGuides} />}
      {made.guides && <div className="st" data-many={cards.length > 5} data-chosen={!!chosen} data-settling={settling} data-on={view === "guides"} inert={view !== "guides"} lang={chosen?.tag}>
      {chosen && (
        <section className="st-stage">
          <h1>{chosen.title}</h1>
          <svg key={`${chosen.tag}${turn}`} className={turn ? "st-guide st-forward" : "st-guide"} viewBox="-60 -126 120 134" aria-hidden="true">
            <ellipse cy="2" rx="34" ry="5" fill="var(--wave)" /><Figure who={chosen.theme} pose={pose} talking={v.state === "speaking"} />
          </svg>
          <div className="st-say">
            <p className="st-line" aria-live="polite">{chosen.hello.text}</p>
            <Link className="go" href={`${path ?? "/doors"}?lang=${chosen.tag}`}>{chosen.start.go}</Link>
            <p className="st-note">{chosen.start.invented}</p>
            <Powered />
          </div>
        </section>
      )}
      {!chosen && <>
        {SKY}
        {/* The name stays in English until a language is chosen. */}
        <h1 lang="en">{cards.find((c) => c.tag === "en")!.title}</h1>
        <p className="st-pick wl-words"><Stack words={turns.map((c) => ({ tag: c.tag, text: c.start.pick }))} now={speaks} first={first} /></p>
      </>}
      {/* Nobody has chosen a language yet, so the name of this group is said in all of them. */}
      <div ref={row} className="st-cards" role="group" tabIndex={-1} aria-label={chosen ? chosen.start.choose : cards.map((c) => c.start.choose).join(". ")}>
        {cards.map((c, i) => (
          <button key={c.tag} lang={c.tag} data-theme={c.theme} aria-pressed={c === chosen} aria-label={`${c.own}, ${c.name}`} onClick={() => choose(c)}>
            <svg viewBox="-46 -128 92 134" aria-hidden="true"><path d="M-40 6V-78Q-40-124 0-124Q40-124 40-78V6z" fill="var(--ground)" stroke="#34102f" strokeWidth="3" /><g className="st-walk" style={{ "--n": i } as CSSProperties}><Figure who={c.theme} pose={!chosen && c === now ? "wave" : "rest"} /></g></svg>
            <span>{c.own}</span>{!chosen && <small>{c.name}</small>}
          </button>
        ))}
      </div>
      {!chosen && <Powered dark className="st-sarvam" />}
      </div>}
    </main>
  );
}
