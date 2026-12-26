"use client";
// Runs the visit: who speaks, what the visitor can do now, and what the picture shows.
import { useCallback, useEffect, useRef, useState } from "react";
import { FACTS, UI, type GolcondaLanguage, type LineId } from "@/lib/stories/golconda";
import type { SignedLine } from "@/lib/story";
import { useVoice } from "@/lib/voice/useVoice";
import Scene from "./Scene";
import type { Phase } from "./scene-types";
import "./play.css";

type Props = {
  lines: Record<GolcondaLanguage, Record<LineId, SignedLine>>;
  languages: GolcondaLanguage[];
  facts: { id: string; text: string; source: string }[];
  mock: boolean;
};
type Answer = { line: SignedLine; understood: "yes" | "partly" | "no" | "not_an_answer"; error?: string };

const NAMES: Record<GolcondaLanguage, string> = { "te-IN": "తెలుగు", "hi-IN": "हिन्दी", "en-IN": "English" };
/** The line that belongs to each moment. It is said again if the language changes or after an interruption. */
const LINE_FOR: Partial<Record<Phase, LineId>> = { messenger: "messenger", road: "road", fail: "fail", dome: "dome", top: "why" };

export default function Play({ lines, languages, facts, mock }: Props) {
  const [language, setLanguage] = useState<GolcondaLanguage>(languages[0]);
  const [phase, setPhaseState] = useState<Phase>("waiting");
  const [line, setLine] = useState<SignedLine | null>(null);
  const [note, setNote] = useState("");
  const [thinking, setThinking] = useState(false);
  const [solved, setSolved] = useState(false);
  const [text, setText] = useState("");
  const phaseNow = useRef(phase), languageNow = useRef(language), solvedNow = useRef(solved);
  const spokeIn = useRef<Phase>(phase);
  const earlier = useRef<string[]>([]);
  const asking = useRef<AbortController | null>(null);
  const t = (k: keyof typeof UI) => UI[k][language];

  // New buttons appear where the old ones were, so a double tap must not press them too.
  const [settling, setSettling] = useState(false);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const guard = () => { setSettling(true); clearTimeout(settle.current); settle.current = setTimeout(() => setSettling(false), 450); };
  const setPhase = (p: Phase) => { phaseNow.current = p; setPhaseState(p); guard(); };
  const setDone = (s: boolean) => { solvedNow.current = s; setSolved(s); guard(); };

  const v = useVoice({
    place: "golconda",
    want: phase === "messenger" || phase === "road" || phase === "dome" ? "clap" : phase === "waiting" || phase === "clapRoad" || phase === "clapDome" || phase === "done" ? "nothing" : "talk",
    onClap: () => clap(),
    onSpeechStart: () => { spokeIn.current = phaseNow.current; asking.current?.abort(); setThinking(false); setNote(""); },
    onSpeech: (words, heard) => {
      // The visitor chose to speak Hindi, English or Telugu, so the guide follows.
      const l = languages.find((x) => x === heard);
      if (l) choose(l);
      // Words from an earlier moment must not count as the answer to a question asked since.
      if (spokeIn.current === phaseNow.current) ask(words);
    },
    onSpeechFailed: (why) => {
      if (spokeIn.current !== phaseNow.current) return;
      if (phaseNow.current === "messenger") go("road");
      setNote(UI[why === "silent" ? "noHear" : "broken"][languageNow.current]);
    },
  });

  const say = useCallback((l: SignedLine) => { setLine(l); setNote(""); return v.say(l); }, [v]);

  function choose(l: GolcondaLanguage) { languageNow.current = l; setLanguage(l); document.documentElement.lang = l.slice(0, 2); }

  /** `quiet`: show the line but do not say it, because the visitor is about to type. */
  async function go(p: Phase, quiet = false) {
    asking.current?.abort(); setThinking(false); setNote(""); setText(""); v.stop(); setPhase(p);
    const id = LINE_FOR[p], mine = lines[languageNow.current];
    if (p === "messenger") v.prefetch(mine.road);
    if (p === "road") v.prefetch(mine.fail);
    if (p === "fail") v.prefetch(mine.dome);
    if (p === "dome") v.prefetch(mine.why);
    if (!id) return;
    if (quiet) return setLine(mine[id]);
    const how = await say(mine[id]);
    // Bashir answers the messenger by himself. Every other moment waits for the visitor.
    if (p === "messenger" && how === "done" && phaseNow.current === "messenger") go("road");
  }

  function begin(l: GolcondaLanguage) {
    v.unlock(); choose(l);
    if (phaseNow.current === "waiting") return void go("messenger");
    const id = solvedNow.current && phaseNow.current === "top" ? "yes" : LINE_FOR[phaseNow.current];
    asking.current?.abort(); setThinking(false);
    if (id === "messenger") go("messenger");
    else if (id) say(lines[l][id]);
  }

  function clap() {
    const p = phaseNow.current;
    // Clapping before the messenger has finished is fine. It just skips ahead.
    if (p !== "messenger" && p !== "road" && p !== "dome") return;
    asking.current?.abort(); setThinking(false); v.stop(); v.unlock(); setNote("");
    clapSound(v.muted, p === "dome");
    setPhase(p === "dome" ? "clapDome" : "clapRoad");
  }

  async function ask(words: string) {
    words = words.trim();
    if (!words) return;
    const p = phaseNow.current, after = p === "top";
    v.stop(); asking.current?.abort();
    const mine = (asking.current = new AbortController());
    const slow = setTimeout(() => mine.abort("slow"), 14_000);
    setNote(""); setThinking(true);
    try {
      const r = await fetch("/api/ask", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: mine.signal,
        body: JSON.stringify({ place: "golconda", text: words.slice(0, 400), language: languageNow.current, stage: after ? "after" : "before", earlier: earlier.current }),
      });
      const a: Answer = await r.json();
      if (asking.current !== mine) return;
      if (!r.ok) throw new Error(a.error);
      earlier.current = [...earlier.current, words.slice(0, 400)].slice(-3);
      setThinking(false); setText("");
      if (after && a.understood === "yes") setDone(true);
      const how = await say(a.line);
      // An interruption during the messenger's news must not leave the visitor stuck there.
      if (how === "done" && phaseNow.current === "messenger") go("road");
    } catch {
      if (asking.current !== mine || (mine.signal.aborted && mine.signal.reason !== "slow")) return;
      setThinking(false);
      if (phaseNow.current === "messenger") go("road");
      setNote(UI.broken[languageNow.current]);
    } finally { clearTimeout(slow); }
  }

  function pick(id: "yes" | "louder" | "wind") {
    asking.current?.abort(); setThinking(false);
    if (id === "yes") setDone(true);
    say(lines[languageNow.current][id]);
  }

  function again() { setDone(false); earlier.current = []; setText(""); go("messenger"); }

  useEffect(() => () => { asking.current?.abort(); clearTimeout(settle.current); }, []);
  // A note covers Bashir's line, so it goes away again.
  useEffect(() => { if (!note) return; const x = setTimeout(() => setNote(""), 4500); return () => clearTimeout(x); }, [note]);

  const clapping = phase === "clapRoad" || phase === "clapDome";
  const status = v.state === "hearing" ? t("hearing") : thinking || v.state === "thinking" ? t("thinking") : note;
  const words = status || (phase === "clapRoad" ? t("scatter") : phase === "clapDome" ? t("climbing") : line?.text ?? "");
  const talking = !status && !clapping && v.state === "speaking" && line ? (line.who === "messenger" ? "messenger" : "guide") : null;

  return (
    <div className={`play p-${phase}`} data-phase={phase} data-solved={solved} data-settling={settling} lang={language.slice(0, 2)}>
      <div className="stage">
        <Scene phase={phase} talking={talking} label={`${t("title")}. ${t("where")}`} domeLabel={t("goDome")}
          onDome={() => { v.unlock(); go("dome"); }} onScattered={() => go("fail")} onLit={() => go("top")} />
        <header><h1>{t("title")}</h1><p>{t("where")}</p></header>
        {phase !== "waiting" && (
          <div className="tools">
            <button aria-pressed={v.muted} onClick={() => v.setMuted(!v.muted)}>{v.muted ? t("soundOff") : t("soundOn")}</button>
            <div role="group" aria-label="Language">
              {languages.map((l) => <button key={l} lang={l.slice(0, 2)} aria-pressed={l === language} onClick={() => begin(l)}>{NAMES[l]}</button>)}
            </div>
          </div>
        )}
      </div>

      <section className="talk">
        {phase === "waiting" ? (
          <div className="start">
            <div className="acts">{languages.map((l, i) => <button key={l} lang={l.slice(0, 2)} className={i ? "" : "go"} onClick={() => begin(l)}>{NAMES[l]} <small>{UI.begin[l]}</small></button>)}</div>
          </div>
        ) : phase === "done" ? (
          <div className="end">
            <p className="stamp">{t("stamp")}</p>
            <ul>{facts.map((f) => (
              <li key={f.id}>{language === "en-IN" ? f.text : FACTS[f.id][language]} <a href={f.source} target="_blank" rel="noreferrer">{t("source")}</a></li>
            ))}</ul>
            <button className="go" onClick={again}>{t("again")}</button>
          </div>
        ) : (
          <>
            <div className="words">
              <p className="who">{line?.who === "messenger" && !status ? t("runner") : t("bashir")}</p>
              <p className="line" aria-live="polite">{words}</p>
            </div>
            <div className="acts">
              {(phase === "messenger" || phase === "road" || phase === "dome") && <button className="go" onClick={clap}>{t("clap")}</button>}
              {phase === "fail" && <button className="go" onClick={() => { v.unlock(); go("dome"); }}>{t("goDome")}</button>}
              {phase === "top" && !solved && <>
                <button onClick={() => pick("louder")}>{t("louder")}</button>
                <button onClick={() => pick("yes")}>{t("dome")}</button>
                <button onClick={() => pick("wind")}>{t("wind")}</button>
              </>}
              {phase === "top" && solved && <button className="go" onClick={() => { v.closeMic(); go("done"); }}>{t("finish")}</button>}
            </div>
            {!clapping && (
              <form className="reply" onSubmit={(e) => { e.preventDefault(); v.unlock(); ask(text); }}>
                {v.state === "hearing" ? <button type="button" className="mic on" onClick={v.finishSpeech}>{t("stopSpeak")}</button>
                  : v.mic === "on" ? <button type="button" className="mic on" aria-pressed="true" onClick={v.closeMic}>{t("micOn")}</button>
                  : v.mic === "refused" ? null
                  : <button type="button" className={phase === "top" && !solved ? "mic go" : "mic"} disabled={v.mic === "asking"} onClick={() => { v.unlock(); v.openMic(); }}>{phase === "messenger" || phase === "road" || phase === "dome" ? t("micClap") : phase === "top" ? t("speak") : t("mic")}</button>}
                <input aria-label={t("type")} placeholder={t("type")} value={text} maxLength={400} onChange={(e) => setText(e.target.value)} onFocus={() => phaseNow.current === "messenger" ? void go("road", true) : v.stop()} />
                <button disabled={!text.trim()}>{t("send")}</button>
                {v.mic === "refused" && <p className="refused">{t("micNo")}</p>}
              </form>
            )}
          </>
        )}
        <p className="note">{t("invented")}{mock ? " Practice mode: no Sarvam voice yet." : ""}</p>
      </section>
    </div>
  );
}

/** The clap itself, made in the browser. Under the dome it rings on, like an echo. */
let context: AudioContext | undefined;
function clapSound(muted: boolean, echo: boolean) {
  if (muted) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const hits = echo ? [[0, 1], [0.09, 0.45], [0.19, 0.28], [0.31, 0.16], [2.9, 0.12]] : [[0, 1]];
    for (const [when, volume] of hits) {
      const size = Math.floor(context.sampleRate * 0.09), buffer = context.createBuffer(1, size, context.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * 0.13));
      const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
      filter.type = "bandpass"; filter.frequency.value = 1500; gain.gain.value = volume; source.buffer = buffer;
      source.connect(filter).connect(gain).connect(context.destination);
      source.start(context.currentTime + when);
    }
  } catch { /* No sound is fine. The picture shows the clap. */ }
}
