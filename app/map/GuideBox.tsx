"use client";
// The top buttons and the guide with their one line, the same at the doors and on the map, so the guide seems to come along.
import Link from "next/link";
import type { ReactNode } from "react";
import type { Kit } from "@/lib/content";
import Figure from "../guide/Figure";
import Powered from "../sarvam/Powered";
import Sound from "../sound/Sound";
import type { MapTalk } from "./useMapTalk";

export function Tools({ kit, talk: { v } }: { kit: Kit; talk: MapTalk }) {
  const t = kit.words.common;
  return (
    <div className="mm-tools">
      <Sound muted={v.muted} setMuted={v.setMuted} on={t.soundOn} off={t.soundOff} />
      <Link href={`/?lang=${kit.guide.tag}`} aria-label={`${kit.guide.own}. ${t.change}`}>{kit.guide.own}</Link>
    </div>
  );
}
/** `instead`: shown when there is no line to say. `micNo`: what to do without a microphone. */
export default function GuideBox({ kit, talk, mock, leaving, showing, settling, instead, micNo, children }: { kit: Kit; talk: MapTalk; mock: boolean; leaving: boolean; showing: boolean; settling?: boolean; instead?: string; micNo: string; children?: ReactNode }) {
  const { v, line, note, heard, thinking, offer, off } = talk, t = kit.words.common;
  const talking = v.state === "speaking" && !note && !thinking;
  return (
    <section className="mm-guide">
      <svg viewBox="-34 -122 82 124" aria-hidden="true"><Figure who={kit.guide.theme} pose={showing ? "show" : "rest"} talking={talking} /></svg>
      <div>
        <p className="mm-words" aria-live="polite">{v.state === "hearing" ? t.hearing : thinking || (leaving && heard) ? `“${heard}”` : v.state === "thinking" ? t.thinking : note || line?.text || instead}</p>
        {!off && v.mic === "refused" && <p className="mm-refused">{micNo}</p>}
        <div className="mm-acts" data-settling={settling} onKeyDown={(e) => { if (e.repeat && e.key === "Enter") e.preventDefault(); }}>
          {children}
          {v.state === "hearing" ? <button className="mic on" onClick={v.finishSpeech}>{t.stopSpeak}</button>
            : v.mic === "on" ? <button className="mic on" aria-pressed="true" onClick={v.closeMic}>{t.micOn}</button>
            : mock || off || v.mic === "refused" ? null
            : <button className="mic" disabled={v.mic === "asking"} onClick={() => { v.unlock(); v.stop(); void v.openMic(); }}>{t.speak}</button>}
          {offer && <Link className="other" lang={kit.offers[offer]!.tag} href={`/?lang=${kit.offers[offer]!.tag}`}>{kit.offers[offer]!.ask}</Link>}
          <Powered />
        </div>
      </div>
    </section>
  );
}
