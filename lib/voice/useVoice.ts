"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Language } from "../languages";
import type { SignedLine } from "../story";
import { Ear, type Mic } from "./ear";
import { Player } from "./player";
import { whyNot, type Why } from "./why";

export type { Mic };
const OUT: { el: HTMLAudioElement | null; unlocked: boolean; muted: boolean } = { el: null, unlocked: false, muted: false };
/** "Sound off" also lasts through a refresh, in this tab. A private window may refuse to keep it, and then it lasts until the refresh. */
const KEPT = "kmi-sound-off";
let read = false;
const wasMuted = () => { try { return sessionStorage.getItem(KEPT) === "1"; } catch { return false; } };
const keepMuted = (m: boolean) => { try { if (m) sessionStorage.setItem(KEPT, "1"); else sessionStorage.removeItem(KEPT); } catch { /* it still works on this page */ } };
export type VoiceState = "quiet" | "speaking" | "hearing" | "thinking"; // speaking = the guide; hearing = the visitor is talking; thinking = turning speech into text
export type VoiceOptions = {
  /** A place's id, or "map". */
  place: string;
  /** The visitor's language, when it is fixed. Without it, Sarvam finds out the language. */
  language?: Language;
  /** Live calls are off. Claps and whispers still work, because they are heard here in the browser. Speech is not sent. */
  off?: boolean;
  /** What to listen for when the mic is on. Speech that has already started is always finished. */
  want: "clap" | "beat" | "whisper" | "talk" | "nothing";
  onClap: () => void;
  /** Every sharp loud sound while `want` was "beat": a clap or a spoken "ta!". It comes at once, so quick beats count one by one. */
  onBeat?: () => void;
  /** The visitor whispered while `want` was "whisper" and the guide was quiet. The sound is not sent anywhere.
   *  After this the mic hears nothing at all until `want` changes. */
  onWhisper?: () => void;
  /** The visitor shouted while `want` was "whisper" and the guide was quiet. Works like onWhisper. */
  onShout?: () => void;
  /** The visitor started talking; the guide has already been stopped. One onSpeech or onSpeechFailed follows, unless cancel() is called. */
  onSpeechStart: () => void;
  onSpeech: (text: string, language: string | null) => void;
  onSpeechFailed: (why: "silent" | Why) => void;
};

export function useVoice(o: VoiceOptions) {
  const now = useRef(o);
  const whispered = useRef(false);
  useLayoutEffect(() => { now.current = o; });
  useLayoutEffect(() => { whispered.current = false; }, [o.want]);
  const [mic, setMic] = useState<Mic>("off");
  const [speaking, setSpeaking] = useState(false);
  const [visitor, setVisitor] = useState<"hearing" | "thinking" | null>(null);
  const [sounded, setSounded] = useState<string[]>([]); // the marks of the last lines that were really heard
  const [muted, setMutedState] = useState(() => OUT.muted); // sound off stays off on the next page

  // Made once. It uses no browser features until a method is called, so it is safe on the server.
  const [voice] = useState(() => {
    const player = new Player(setSpeaking, OUT);
    player.muted = OUT.muted; player.onSound = (mark) => setSounded((had) => [...had, mark].slice(-20));
    let sending: AbortController | null = null;

    async function send(wav: Blob) {
      if (now.current.off) { setVisitor(null); now.current.onSpeechFailed("off"); return; }
      const mine = (sending = new AbortController());
      setVisitor("thinking");
      const slow = setTimeout(() => mine.abort(), 15_000);
      let text = "", language: string | null = null, why: "silent" | Why = "silent";
      try {
        const form = new FormData();
        form.append("audio", wav); form.append("place", now.current.place); if (now.current.language) form.append("language", now.current.language);
        const r = await fetch("/api/listen", { method: "POST", body: form, signal: mine.signal });
        if (!r.ok) why = await whyNot(r);
        else { const d = await r.json(); text = String(d.text ?? "").trim(); language = d.language ?? null; }
      } catch { why = "failed"; }
      clearTimeout(slow);
      if (sending !== mine) return; // the page was closed, or the visitor went on talking
      sending = null; setVisitor(null);
      if (text) now.current.onSpeech(text, language); else now.current.onSpeechFailed(why);
    }

    const ear = new Ear({
      want: () => whispered.current ? "nothing" : now.current.want, guide: () => player.sounding, busy: () => sending !== null,
      onMic: setMic,
      onClap: () => now.current.onClap(),
      onBeat: () => now.current.onBeat?.(),
      onWhisper: () => { whispered.current = true; now.current.onWhisper?.(); },
      onShout: () => { whispered.current = true; now.current.onShout?.(); },
      onSpeechStart: () => { sending?.abort(); sending = null; player.stop(); setVisitor("hearing"); now.current.onSpeechStart(); },
      onSpeech: (wav) => { void send(wav); },
      onNothing: () => { setVisitor(null); now.current.onSpeechFailed("silent"); },
    });

    return {
      openMic: () => ear.open(),
      closeMic: () => ear.close(),
      unlock: () => player.unlock(),
      say: (line: SignedLine) => player.say(line),
      prefetch: (line: SignedLine) => player.prefetch(line),
      stop: () => player.stop(),
      finishSpeech: () => ear.finish(),
      /** Forgets what the visitor is saying or has just said. The mic stays on. */
      cancel: () => { sending?.abort(); sending = null; ear.forget(); setVisitor(null); },
      setMuted: (m: boolean) => { read = true; OUT.muted = m; keepMuted(m); player.setMuted(m); setMutedState(m); },
      leave: () => { sending?.abort(); sending = null; player.stop(); setVisitor(null); ear.release(false); },
      hidden: () => { if (document.hidden) ear.release(); },
    };
  });

  // Read once, after the first draw matches the server's page, and before any page can say a line.
  useLayoutEffect(() => { if (!read) { read = true; if (wasMuted()) voice.setMuted(true); } }, [voice]);
  useEffect(() => {
    document.addEventListener("visibilitychange", voice.hidden);
    window.addEventListener("pagehide", voice.leave);
    return () => {
      document.removeEventListener("visibilitychange", voice.hidden);
      window.removeEventListener("pagehide", voice.leave);
      voice.leave();
    };
  }, [voice]);

  const { openMic, closeMic, unlock, say, prefetch, stop, finishSpeech, cancel, setMuted } = voice;
  const state: VoiceState = visitor ?? (speaking ? "speaking" : "quiet");
  return { mic, state, muted, sounded, openMic, closeMic, unlock, say, prefetch, stop, finishSpeech, cancel, setMuted };
}
