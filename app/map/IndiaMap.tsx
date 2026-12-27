"use client";
// The map. The guide stands beside it and suggests a place. The visitor says yes, no or another name, or taps a place at any time.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import type { Kit } from "@/lib/content";
import { MAP } from "@/lib/india-outline";
import type { Language } from "@/lib/languages";
import { readStamps } from "@/lib/stamps";
import type { SignedLine } from "@/lib/story";
import { useVoice } from "@/lib/voice/useVoice";
import { whyNot, type Why } from "@/lib/voice/why";
import Figure from "../guide/Figure";
import { STAND } from "./stands";
import Monument from "./Monuments";
import "./map.css";

type MapPlace = { id: string; name: string; doThis: string };
const TRAVEL_MS = 600;

// Stamps live in this browser, so the server draws none and they appear after the page wakes up.
const watchStamps = (changed: () => void) => { window.addEventListener("storage", changed); return () => window.removeEventListener("storage", changed); };
const stampList = () => readStamps().join(" ");

/** `resting`: the page was opened with live calls switched off, so there is no mic. Every place still opens with a tap. */
export default function IndiaMap({ kit, mock, resting, places, children }: { kit: Kit; mock: boolean; resting: boolean; places: MapPlace[]; children: ReactNode }) {
  const { guide, words, lines, language } = kit, t = words.common;
  const router = useRouter();
  const done = useSyncExternalStore(watchStamps, stampList, () => "").split(" ");
  const [going, setGoing] = useState<string | null>(null);
  const [offered, setOffered] = useState<string | null>(null);
  const [line, setLine] = useState<SignedLine | null>(null);
  const [note, setNote] = useState("");
  const [heard, setHeard] = useState(""); // shown while the guide thinks, so a wrong word is easy to notice
  const unanswered = useRef(""); // said, but the visitor went on talking before the reply came
  const [thinking, setThinking] = useState(false);
  const [offer, setOffer] = useState<Language | null>(null);
  const [settling, setSettling] = useState(false); // a double tap on "somewhere else" must not skip a place
  const [off, setOff] = useState(resting);
  const settle = useRef(0);
  const timer = useRef(0), asking = useRef<AbortController | null>(null), offeredNow = useRef<string | null>(null);

  const sorry = (why: "silent" | Why) => { if (why === "off") setOff(true); setNote(why === "silent" ? t.noHear : why === "failed" ? t.broken : t.resting); };

  const v = useVoice({
    place: "map", language, off, want: going || off ? "nothing" : "talk",
    onClap() {},
    onSpeechStart: () => { asking.current?.abort(); setThinking(false); setNote(""); },
    onSpeech: (said) => void answer(said),
    onSpeechFailed: (why) => {
      if (why === "silent" && unanswered.current) return void answer(""); // it was only a noise, so ask again
      unanswered.current = ""; sorry(why);
    },
  });
  const say = (id: string) => { setNote(""); setLine(lines[id]); void v.say(lines[id]); };
  function suggest(id: string | null, otherwise: string) { offeredNow.current = id; setOffered(id); setSettling(true); clearTimeout(settle.current); settle.current = window.setTimeout(() => setSettling(false), 450); say(id ? `go-${id}` : otherwise); }

  /** The next place without a stamp, after the one just offered. After the last one, the visitor chooses. */
  function next() {
    const left = places.filter((p) => !readStamps().includes(p.id)), at = places.findIndex((p) => p.id === offeredNow.current);
    suggest(left.find((p) => places.indexOf(p) > at)?.id ?? null, left.length ? "where" : "all");
  }

  // Coming back must show the whole map, also when the browser kept the old page alive.
  useEffect(() => {
    const reset = () => { clearTimeout(timer.current); setGoing(null); };
    const first = setTimeout(next, 300);
    window.addEventListener("pageshow", reset);
    return () => { clearTimeout(first); clearTimeout(settle.current); asking.current?.abort(); window.removeEventListener("pageshow", reset); reset(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.documentElement.lang = guide.tag; }, [guide.tag]);

  // On a small phone the map is taller than the screen. It opens at the top, with the title and the buttons. A later suggestion
  // that is out of sight, or under the guide's words, comes into view, and the page moves no more than it needs to.
  const opened = useRef(false);
  useEffect(() => {
    if (!offered) return;
    if (!opened.current) { opened.current = true; return; }
    const place = document.querySelector(".mm-place[data-offered=true]")?.getBoundingClientRect(), words = document.querySelector(".mm-guide")?.getBoundingClientRect();
    if (!place || !words) return;
    const beside = words.right <= place.left || words.left >= place.right, floor = (beside ? innerHeight : Math.min(innerHeight, words.top)) - 8;
    const by = place.top < 8 ? place.top - 8 : place.bottom > floor ? place.bottom - floor : 0;
    if (by) window.scrollBy({ top: by, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [offered]);

  useEffect(() => { if (off && v.mic === "on") v.closeMic(); }, [off, v.mic]); // eslint-disable-line react-hooks/exhaustive-deps
  // A note covers the suggestion, so it goes away again, as it does at a place.
  useEffect(() => { if (!note) return; const x = setTimeout(() => setNote(""), 4500); return () => clearTimeout(x); }, [note]);

  const quiet = () => { asking.current?.abort(); unanswered.current = ""; setThinking(false); v.cancel(); v.unlock(); };
  /** `said`: the words that chose this place. They stay on the page, so an older question does not come back on the way. */
  function travel(id: string, said = "") {
    if (going) return;
    quiet(); setHeard(said); v.stop(); v.closeMic();
    const open = () => router.push(`/place/${id}?lang=${guide.tag}`);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return open();
    setGoing(id);
    timer.current = window.setTimeout(open, TRAVEL_MS);
  }
  function tapped(e: MouseEvent<HTMLAnchorElement>, id: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault(); travel(id);
  }
  async function answer(said: string) {
    const mine = (asking.current = new AbortController()), slow = setTimeout(() => mine.abort("slow"), 14_000);
    const all = (unanswered.current = `${unanswered.current} ${said}`.trim().slice(-400));
    setHeard(all); setThinking(true); setOffer(null);
    let why: Why = "failed";
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, signal: mine.signal, body: JSON.stringify({ map: true, text: all, language, offered: offeredNow.current }) });
      if (!r.ok) { why = await whyNot(r); throw new Error(why); }
      const a: { do: "visit" | "next" | "unclear"; place: string | null; speaks?: Language } = await r.json();
      if (asking.current !== mine) return;
      unanswered.current = "";
      setThinking(false);
      if (a.speaks && kit.offers[a.speaks]) setOffer(a.speaks);
      if (a.do === "visit" && a.place) travel(a.place, all);
      else if (a.do === "next") next();
      else say("unclear");
    } catch {
      if (asking.current !== mine || (mine.signal.aborted && mine.signal.reason !== "slow")) return;
      unanswered.current = ""; setThinking(false); sorry(why);
    } finally { clearTimeout(slow); }
  }

  const at = (id: string) => {
    const { tall, wide } = STAND[id];
    return { "--tx": tall[0] / MAP.w, "--ty": tall[1], "--wx": wide[0] / MAP.w, "--wy": wide[1] } as CSSProperties;
  };
  const talking = v.state === "speaking" && !note && !thinking;

  return (
    <main className="mm framed" data-going={going ? "" : undefined} data-theme={guide.theme} lang={guide.tag}>
      <header>
        <h1>{words.app.title}</h1>
        <div className="mm-tools">
          <button aria-pressed={v.muted} onClick={() => v.setMuted(!v.muted)}>{v.muted ? t.soundOff : t.soundOn}</button>
          <Link href={`/?lang=${guide.tag}`} aria-label={`${guide.own}. ${t.change}`}>{guide.own}</Link>
        </div>
      </header>
      <div className="mm-fit">
        <div className="mm-stage" style={going ? at(going) : undefined}>
          {children}
          {places.map((p) => {
            const stamped = done.includes(p.id);
            return (
              <Link key={p.id} href={`/place/${p.id}?lang=${guide.tag}`} prefetch className="mm-place" data-offered={p.id === offered} style={at(p.id)} onClick={(e) => tapped(e, p.id)}>
                <Monument id={p.id} lit={stamped} />
                <span className="mm-name"><strong>{p.name}</strong>{" "}<span>{p.doThis}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.500L8.500 6 3 10.500" /></svg></span></span>
                {stamped && <span className="mm-stamp"><svg viewBox="0 0 24 14" aria-hidden="true"><path d="M4 7l6 5L20 2" /></svg><span>{words.map.stamped}</span></span>}
              </Link>
            );
          })}
        </div>
      </div>
      <section className="mm-guide">
        <svg viewBox="-34 -122 82 124" aria-hidden="true"><Figure who={guide.theme} pose={offered ? "show" : "rest"} talking={talking} /></svg>
        <div>
          <p className="mm-words" aria-live="polite">{v.state === "hearing" ? t.hearing : thinking || (going && heard) ? `“${heard}”` : v.state === "thinking" ? t.thinking : note || line?.text}</p>
          {!off && v.mic === "refused" && <p className="mm-refused">{words.map.micNo}</p>}
          <div className="mm-acts" data-settling={settling} onKeyDown={(e) => { if (e.repeat && e.key === "Enter") e.preventDefault(); }}>
            {offered && <><button className="go" onClick={() => travel(offered)}>{words.map.yes}</button><button onClick={() => { quiet(); next(); }}>{words.map.no}</button></>}
            {v.state === "hearing" ? <button className="mic on" onClick={v.finishSpeech}>{t.stopSpeak}</button>
              : v.mic === "on" ? <button className="mic on" aria-pressed="true" onClick={v.closeMic}>{t.micOn}</button>
              : mock || off || v.mic === "refused" ? null
              : <button className="mic" disabled={v.mic === "asking"} onClick={() => { v.unlock(); v.stop(); void v.openMic(); }}>{t.speak}</button>}
            {offer && <Link className="other" lang={kit.offers[offer]!.tag} href={`/?lang=${kit.offers[offer]!.tag}`}>{kit.offers[offer]!.ask}</Link>}
          </div>
        </div>
      </section>
      <p className="mm-credit">{off ? <strong>{t.resting} </strong> : mock && <strong>{t.practice} </strong>}{words.map.credit}</p>
    </main>
  );
}
