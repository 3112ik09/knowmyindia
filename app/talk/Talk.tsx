"use client";
// A plain page to test the voice before it goes into the real scene.
import Powered from "../sarvam/Powered";
import { useRef, useState } from "react";
import { LANGUAGES, type Language } from "@/lib/languages";
import type { SignedLine } from "@/lib/story";
import { useVoice } from "@/lib/voice/useVoice";

type Answer = { say: string; understood: string; line: SignedLine; mock: boolean; sources: { text: string; source: string }[]; error?: string };

export default function Talk({ place }: { place: { id: string; languages: Language[] } }) {
  const [language, setLanguage] = useState(place.languages[0]);
  const [stage, setStage] = useState<"before" | "after">("after");
  const [want, setWant] = useState<"clap" | "talk">("talk");
  const [claps, setClaps] = useState(0);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("Ask the guide something, or tell them why the clap works.");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const turn = useRef(0);
  const earlier = useRef<string[]>([]);

  const voice = useVoice({
    place: place.id, want,
    onClap: () => setClaps((c) => c + 1),
    onSpeechStart: () => { turn.current++; setStatus("I am listening..."); },
    onSpeech: (words) => { setText(words); void ask(words); },
    onSpeechFailed: (why) => setStatus(why === "silent" ? "I heard nothing. Try again, or type." : "I could not hear that. You can type instead."),
  });

  async function ask(words: string) {
    if (!words.trim()) return;
    const mine = ++turn.current;
    voice.stop(); setStatus("The guide is thinking...");
    const started = performance.now();
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ place: place.id, text: words, language, stage, earlier: earlier.current }) });
      const a: Answer = await r.json();
      if (mine !== turn.current) return; // the visitor said something else meanwhile
      if (!r.ok) return setStatus(a.error ?? "Something went wrong.");
      earlier.current = [...earlier.current, words].slice(-3);
      setAnswer(a);
      setStatus(`Understood: ${a.understood}. Reply in ${((performance.now() - started) / 1000).toFixed(1)} s.${a.mock ? " Mock mode: no Sarvam call was made." : ""}`);
      await voice.say(a.line);
    } catch { if (mine === turn.current) setStatus("No connection. Please try again."); }
  }

  return (
    <main>
      <h1>Talk to the guide</h1>
      <p role="status">{status}</p>
      <p>Microphone: {voice.mic}. Now: {voice.state}. Claps heard: {claps}.</p>
      <div className="row">
        <select aria-label="Language" value={language} onChange={(e) => setLanguage(place.languages.find((l) => l === e.target.value)!)}>
          {place.languages.map((l) => <option key={l} value={l}>{LANGUAGES[l]}</option>)}
        </select>
        <select aria-label="Stage" value={stage} onChange={(e) => setStage(e.target.value as typeof stage)}>
          <option value="before">Before it works</option><option value="after">After it works</option>
        </select>
        <select aria-label="Listen for" value={want} onChange={(e) => setWant(e.target.value as typeof want)}>
          <option value="talk">Talk</option><option value="clap">Clap or talk</option>
        </select>
      </div>
      <div className="row">
        <button onClick={() => { voice.unlock(); if (voice.mic === "on") voice.closeMic(); else void voice.openMic(); }}>{voice.mic === "on" ? "Turn mic off" : "Turn mic on"}</button>
        {voice.mic === "on" && <button onClick={voice.finishSpeech} disabled={voice.state === "thinking"}>Done</button>}
        <button onClick={() => voice.setMuted(!voice.muted)}>{voice.muted ? "Sound off" : "Sound on"}</button>
      </div>
      <form className="row" onSubmit={(e) => { e.preventDefault(); voice.unlock(); void ask(text); }}>
        <input aria-label="Your words" value={text} maxLength={400} onChange={(e) => setText(e.target.value)} placeholder="Or type here" />
        <button>Send</button>
      </form>
      <p className="said">{answer?.say}</p>
      {answer?.sources.map((s) => <p key={s.text}>{s.text} <a href={s.source}>Source</a></p>)}
      <p>The guide is an invented character. The voice is made by AI. Your speech is sent to Sarvam to be turned into text.</p>
      <Powered dark />
    </main>
  );
}
