"use client";
// A plain page to test the voice before it goes into the real scene.
import { useRef, useState } from "react";
import { LANGUAGES, isLanguage, type Language } from "@/lib/languages";

type Answer = { say: string; understood: string; mark: string; language: Language; mock?: boolean; sources: { text: string; source: string }[]; error?: string };

export default function Talk() {
  const [language, setLanguage] = useState<Language>("hi-IN");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("Ask Bashir something, or tell him why the clap works.");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  async function ask(words: string) {
    if (!words.trim()) return;
    setBusy(true); setStatus("Bashir is thinking..."); audio.current?.pause();
    const started = performance.now();
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ place: "golconda", text: words, language }) });
      const a: Answer = await r.json();
      if (!r.ok) return setStatus(a.error ?? "Something went wrong.");
      setAnswer(a); setStatus(`Understood: ${a.understood}. Reply in ${((performance.now() - started) / 1000).toFixed(1)} s.${a.mock ? " Mock mode: no Sarvam call was made." : ""}`);
      const s = await fetch("/api/say", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: a.say, language: a.language, mark: a.mark }) });
      if (s.status === 200) {
        const url = URL.createObjectURL(await s.blob());
        audio.current = new Audio(url);
        audio.current.onended = () => URL.revokeObjectURL(url);
        await audio.current.play().catch(() => setStatus("Your browser blocked the sound. The words are below."));
      }
    } catch { setStatus("No connection. Please try again."); } finally { setBusy(false); }
  }

  async function record() {
    if (recording) return recorder.current?.stop();
    audio.current?.pause();
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { return setStatus("The microphone is not available. You can type instead."); }
    const m = new MediaRecorder(stream), parts: Blob[] = [];
    const timer = setTimeout(() => m.state === "recording" && m.stop(), 25_000);
    m.ondataavailable = (e) => parts.push(e.data);
    m.onstop = async () => {
      clearTimeout(timer); stream.getTracks().forEach((t) => t.stop()); setRecording(false); setBusy(true); setStatus("Listening back...");
      const form = new FormData(); form.append("audio", new Blob(parts, { type: m.mimeType })); form.append("place", "golconda");
      try {
        const r = await fetch("/api/listen", { method: "POST", body: form }), d = await r.json();
        if (!r.ok || !d.text) { setBusy(false); return setStatus(d.error ?? "I heard nothing. Try again."); }
        setText(d.text); await ask(d.text);
      } catch { setBusy(false); setStatus("No connection. Please try again."); }
    };
    recorder.current = m; m.start(); setRecording(true); setStatus("Speak now. Press again when you finish.");
  }

  return (
    <main>
      <h1>Talk to Bashir</h1>
      <p role="status">{status}</p>
      <div className="row">
        <select aria-label="Language" value={language} onChange={(e) => isLanguage(e.target.value) && setLanguage(e.target.value)}>
          {Object.keys(LANGUAGES).map((l) => <option key={l}>{l}</option>)}
        </select>
        <button onClick={record} disabled={busy}>{recording ? "Stop" : "Speak"}</button>
      </div>
      <form className="row" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
        <input aria-label="Your words" value={text} maxLength={400} onChange={(e) => setText(e.target.value)} placeholder="Or type here" />
        <button disabled={busy}>Send</button>
      </form>
      <p className="said">{answer?.say}</p>
      {answer?.sources.map((s) => <p key={s.text}>{s.text} <a href={s.source}>Source</a></p>)}
      <p>Bashir is an invented character. His voice is made by AI. Your speech is sent to Sarvam to be turned into text.</p>
    </main>
  );
}
