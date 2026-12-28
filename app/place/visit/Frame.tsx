"use client";
// The page around every scene: title, sound and guide buttons, the one line being said, and the ways to answer.
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import type { Kit } from "@/lib/content";
import { mapPath, type World } from "@/lib/worlds";
import Powered from "../../sarvam/Powered";
import Sound from "../../sound/Sound";
import How from "./How";
import Share from "./Share";
import type { Visit } from "./useVisit";
import "./visit.css";

export type Fact = { id: string; text: string; source: string };
type Props = {
  visit: Visit;
  kit: Kit;
  /** This place's own words, already in the visitor's language. */
  words: { title: string; where: string; stamp: string; invented: string; mic?: string };
  begin: string;
  who: string;           // the name of the person speaking
  doing?: string;        // shown instead of a line while a sound travels
  /** Keeps the room of the reply box while `doing` is shown, so that the picture stays the same size. */
  hold?: boolean;
  scene: ReactNode;
  actions: ReactNode;    // the buttons for this moment
  facts: (Fact & { local?: string })[];
  /** The real place on Google Maps, if there is one. */
  mapUrl?: string;
  /** The map to go back to. */
  world?: World;
  mock: boolean;
};

/** The round stamp. Its words shrink until the longest one fits, because words differ a lot in length between languages. */
function Stamp({ text }: { text: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    let on = true;
    const fit = () => {
      const words = el.current, ring = words?.parentElement;
      if (!on || !words || !ring) return;
      words.style.fontSize = "";
      // Three lines need more room at the corners of the circle than two.
      const room = ring.clientWidth * (words.offsetHeight > ring.clientHeight * 0.5 ? 0.72 : 0.84);
      // And a tall block of short words must still end inside the circle.
      const k = Math.min(1, room / words.offsetWidth, (ring.clientWidth * 0.98) / Math.hypot(words.offsetWidth, words.offsetHeight));
      if (k < 1) words.style.fontSize = `${k}em`;
    };
    fit(); document.fonts?.ready.then(fit); window.addEventListener("resize", fit);
    return () => { on = false; window.removeEventListener("resize", fit); };
  }, [text]);
  return <p className="stamp"><span ref={el}>{text}</span></p>;
}

export default function Frame({ visit, kit, words, begin, who, doing, hold, scene, actions, facts, mapUrl, world, mock }: Props) {
  const { phase, voice: v, status } = visit;
  const { guide, words: { common } } = kit, t = (k: keyof typeof common) => common[k], map = mapPath(guide.tag, world);
  const said = status === "hearing" ? t("hearing") : status === "thinking" ? t("thinking") : visit.note || doing || visit.line?.text || "";
  // The button that was pressed is often gone in the next moment. Keyboard users then carry on from the first new one.
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phase !== "waiting" && document.activeElement === document.body) page.current?.querySelector<HTMLElement>(".talk .acts :is(button, a)")?.focus({ preventScroll: true });
  }, [phase, visit.solved, visit.showing]);
  useEffect(() => { document.documentElement.lang = guide.tag; }, [guide.tag]);
  const mic = v.state === "hearing" ? <button type="button" className="mic on" onClick={v.finishSpeech}>{t("stopSpeak")}</button>
    : v.mic === "on" ? <button type="button" className="mic on" aria-pressed="true" onClick={v.closeMic}>{t("micOn")}</button>
    : v.mic === "refused" ? null
    : <button type="button" className={visit.asksNow ? "mic go" : "mic"} disabled={v.mic === "asking"} onClick={() => { v.unlock(); v.openMic(); }}>{visit.asksNow ? t("speak") : words.mic ?? t("mic")}</button>;
  return (
    <div ref={page} className={`play at-${visit.place} p-${phase}`} data-phase={phase} data-asks={visit.asksNow} data-solved={visit.solved} data-settling={visit.settling} data-theme={guide.theme} lang={guide.tag}>
      <div className="stage">
        {scene}
        <header><h1>{words.title}</h1><p>{words.where}</p></header>
        <div className="tools">
          <Link href={map}>{t("map")}</Link>
          {phase !== "waiting" && <Sound muted={v.muted} setMuted={v.setMuted} on={t("soundOn")} off={t("soundOff")} />}
          {/* No language in this address, so the guide cards show. The new guide then comes to this place. */}
          <Link href={`/?place=${visit.place}`} aria-label={`${guide.own}. ${t("change")}`}>{guide.own}</Link>
        </div>
      </div>

      {/* The same guard as in visit.css, for a key that is pressed twice or held down. Sending is let through: Enter in the box presses that button,
          and it only works when something is typed, so nobody presses it by accident. */}
      <section className="talk" onClickCapture={(e) => { if (visit.settling && !(e.target as Element).closest("[type=submit]")) { e.preventDefault(); e.stopPropagation(); } }}
        onKeyDownCapture={(e) => { if (e.repeat && e.key === "Enter") e.preventDefault(); }}>
        {phase === "waiting" ? (
          <div className="start acts">
            <button className="go" onClick={visit.begin}>{begin}</button>
          </div>
        ) : phase === "done" ? (
          <div className="end">
            <Stamp text={words.stamp} />
            <div className="known"><ul>{facts.map((f) => <li key={f.id}>{f.local ?? f.text} <a href={f.source} target="_blank" rel="noreferrer">{t("source")}</a></li>)}</ul>
              {mapUrl && <a className="real" href={mapUrl} target="_blank" rel="noreferrer">{t("real")} <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2H10V8M10 2L2 10" /></svg></a>}</div>
            <div className="acts"><Link className="go" href={map}>{t("map")}</Link><Share place={visit.place} guide={guide} where={words.where} words={common} /><button onClick={visit.again}>{t("again")}</button></div>
          </div>
        ) : (
          <>
            <div className="words"><p className="who">{doing ? "\u00a0" : who}</p><p className="line" aria-live="polite">{said}</p></div>
            <div className="acts">{actions}</div>
            {(!doing || hold) && (visit.off ? (
              // Only a mic that can still help, for a clap or a whisper, and a kind word about the rest.
              <div className="reply" inert={!!doing} style={doing ? { visibility: "hidden" } : undefined}>
                {visit.hears && mic}
                <p className="refused" role="status">{t("resting")}</p>
              </div>
            ) : (
              <form className="reply" inert={!!doing} style={doing ? { visibility: "hidden" } : undefined} onSubmit={(e) => { e.preventDefault(); v.unlock(); visit.ask(visit.text); }}>
                {mic}
                <input name="words" aria-label={t("type")} placeholder={t("type")} value={visit.text} maxLength={400} autoComplete="off" onChange={(e) => visit.setText(e.target.value)} onFocus={visit.typing} />
                <button type="submit" disabled={!visit.text.trim()}>{t("send")}</button>
                {visit.offer && <Link className="other" lang={kit.offers[visit.offer]!.tag} href={`/?lang=${kit.offers[visit.offer]!.tag}&place=${visit.place}`}>{kit.offers[visit.offer]!.ask}</Link>}
                {visit.unsent ? <p className="refused" role="status">{visit.unsent}</p> : v.mic === "refused" && <p className="refused">{t("micNo")}</p>}
              </form>
            ))}
            {visit.known && !status && !doing && <How known={visit.known} kit={kit} />}
          </>
        )}
        <div className="foot"><Powered /><p className="note">{words.invented}{mock ? ` ${t("practice")}` : ""}</p></div>
      </section>
    </div>
  );
}
