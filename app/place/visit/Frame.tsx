"use client";
// The page around every scene: title, language and sound buttons, the one line being said, and the ways to answer.
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { tagOf, type Language } from "@/lib/languages";
import type { Kit } from "@/lib/content";
import { COMMON, NAMES } from "@/lib/stories/common";
import type { Visit } from "./useVisit";
import "./visit.css";

export type Fact = { id: string; text: string; source: string };
type Props<L extends Language> = {
  visit: Visit;
  /** The visitor's own guide. Places that still have their old guide have none. */
  kit?: Kit;
  /** This place's own words, already in the visitor's language. */
  words: { title: string; where: string; /** Only where the old guide still is. */ thinking?: string; type?: string; stamp: string; invented: string; mic?: string };
  begin: Record<L, string> | string;
  who: string;           // the name of the person speaking
  doing?: string;        // shown instead of a line while a sound travels
  scene: ReactNode;
  actions: ReactNode;    // the buttons for this moment
  facts: (Fact & { local?: string })[];
  /** The real place on Google Maps. */
  mapUrl: string;
  mock: boolean;
};

export default function Frame<L extends Language>({ visit, kit, words, begin, who, doing, scene, actions, facts, mapUrl, mock }: Props<L>) {
  const { language, phase, voice: v, status } = visit;
  const t = (k: keyof typeof COMMON) => kit?.words.common[k] ?? COMMON[k][language];
  const map = kit ? `/map?lang=${kit.guide.tag}` : "/map";
  const type = words.type ?? t("type" as "mic"), begins = (l: Language) => typeof begin === "string" ? begin : begin[l as L];
  const start = visit.begin as (l: Language) => void;
  const said = status === "hearing" ? t("hearing") : status === "thinking" ? words.thinking ?? t("thinking" as "mic") : visit.note || doing || visit.line?.text || "";
  // The button that was pressed is often gone in the next moment. Keyboard users then carry on from the first new one.
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phase !== "waiting" && document.activeElement === document.body) page.current?.querySelector<HTMLElement>(".talk .acts :is(button, a)")?.focus({ preventScroll: true });
  }, [phase, visit.solved]);
  return (
    <div ref={page} className={`play at-${visit.place} p-${phase}`} data-phase={phase} data-asks={visit.asksNow} data-solved={visit.solved} data-settling={visit.settling} data-theme={kit?.guide.theme} lang={tagOf(language)}>
      <div className="stage">
        {scene}
        <header><h1>{words.title}</h1><p>{words.where}</p></header>
        <div className="tools">
          <Link href={map}>{t("map")}</Link>
          {phase !== "waiting" && <>
            <button aria-pressed={v.muted} onClick={() => v.setMuted(!v.muted)}>{v.muted ? t("soundOff") : t("soundOn")}</button>
            {!kit && <div role="group" aria-label="Language">
              {visit.languages.map((l) => <button key={l} lang={tagOf(l)} aria-pressed={l === language} onClick={() => start(l)}>{NAMES[l]}</button>)}
            </div>}
          </>}
          {kit && <Link href={`/?lang=${kit.guide.tag}`} aria-label={`${kit.guide.own}. ${kit.words.common.change}`}>{kit.guide.own}</Link>}
        </div>
      </div>

      <section className="talk">
        {phase === "waiting" ? (
          <div className="start acts">
            {kit ? <button className="go" onClick={() => start(language)}>{begins(language)}</button> : visit.languages.map((l, i) => <button key={l} lang={tagOf(l)} className={i ? "" : "go"} onClick={() => start(l)}>{NAMES[l]} <small>{begins(l)}</small></button>)}
          </div>
        ) : phase === "done" ? (
          <div className="end">
            <p className="stamp">{words.stamp}</p>
            <div className="known"><ul>{facts.map((f) => <li key={f.id}>{f.local ?? f.text} <a href={f.source} target="_blank" rel="noreferrer">{t("source")}</a></li>)}</ul>
              <a className="real" href={mapUrl} target="_blank" rel="noreferrer">{t("real")} <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2H10V8M10 2L2 10" /></svg></a></div>
            <div className="acts"><Link className="go" href={map}>{t("map")}</Link><button onClick={visit.again}>{t("again")}</button></div>
          </div>
        ) : (
          <>
            <div className="words"><p className="who">{doing ? "\u00a0" : who}</p><p className="line" aria-live="polite">{said}</p></div>
            <div className="acts">{actions}</div>
            {!doing && (
              <form className="reply" onSubmit={(e) => { e.preventDefault(); v.unlock(); visit.ask(visit.text); }}>
                {v.state === "hearing" ? <button type="button" className="mic on" onClick={v.finishSpeech}>{t("stopSpeak")}</button>
                  : v.mic === "on" ? <button type="button" className="mic on" aria-pressed="true" onClick={v.closeMic}>{t("micOn")}</button>
                  : v.mic === "refused" ? null
                  : <button type="button" className={visit.asksNow ? "mic go" : "mic"} disabled={v.mic === "asking"} onClick={() => { v.unlock(); v.openMic(); }}>{visit.asksNow ? t("speak") : words.mic ?? t("mic")}</button>}
                <input name="words" aria-label={type} placeholder={type} value={visit.text} maxLength={400} autoComplete="off" onChange={(e) => visit.setText(e.target.value)} onFocus={visit.typing} />
                <button disabled={!visit.text.trim()}>{t("send")}</button>
                {visit.offer && kit && <Link className="other" lang={kit.offers[visit.offer]!.tag} href={`/?lang=${kit.offers[visit.offer]!.tag}`}>{kit.offers[visit.offer]!.ask}</Link>}
                {v.mic === "refused" && <p className="refused">{t("micNo")}</p>}
              </form>
            )}
          </>
        )}
        <p className="note">{words.invented}{mock ? ` ${kit?.words.common.practice ?? "Practice mode: no Sarvam voice yet."}` : ""}</p>
      </section>
    </div>
  );
}
