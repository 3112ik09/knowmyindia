"use client";
// Talking at the doors and on the map: one line from the guide at a time, and what the visitor says back.
import { useEffect, useRef, useState } from "react";
import type { Kit } from "@/lib/content";
import type { Language } from "@/lib/languages";
import type { World } from "@/lib/worlds";
import type { SignedLine } from "@/lib/story";
import { useVoice } from "@/lib/voice/useVoice";
import { whyNot, type Why } from "@/lib/voice/why";

export type Said = { do: "visit" | "next" | "unclear" | "world"; place: string | null; world?: World; soon?: string; speaks?: Language };
type Options = { kit: Kit; resting: boolean; /** On the way to another page. */ leaving: boolean; /** The place the guide has suggested. */ offered: () => string | null; onAnswer: (a: Said, words: string) => void };

export function useMapTalk({ kit, resting, leaving, offered, onAnswer }: Options) {
  const { words: { common: t }, lines, language } = kit;
  const [line, setLine] = useState<SignedLine | null>(null);
  const [note, setNote] = useState("");
  const [heard, setHeard] = useState(""); // shown while the guide thinks, so a wrong word is easy to notice
  const unanswered = useRef(""); // said, but the visitor went on talking before the reply came
  const [thinking, setThinking] = useState(false);
  const [offer, setOffer] = useState<Language | null>(null);
  const [off, setOff] = useState(resting);
  const asking = useRef<AbortController | null>(null);

  const sorry = (why: "silent" | Why) => { if (why === "off") setOff(true); setNote(why === "silent" ? t.noHear : why === "failed" ? t.broken : t.resting); };
  const v = useVoice({
    place: "map", language, off, want: leaving || off ? "nothing" : "talk",
    onClap() {},
    onSpeechStart: () => { asking.current?.abort(); setThinking(false); setNote(""); },
    onSpeech: (said) => void answer(said),
    onSpeechFailed: (why) => {
      if (why === "silent" && unanswered.current) return void answer(""); // it was only a noise, so ask again
      unanswered.current = ""; sorry(why);
    },
  });
  const say = (id: string) => { setNote(""); if (!lines[id]) return setLine(null); setLine(lines[id]); void v.say(lines[id]); };
  const quiet = () => { asking.current?.abort(); unanswered.current = ""; setThinking(false); v.cancel(); v.unlock(); };
  /** Before leaving. `said`: the words that chose it. They stay on the page, so an older question does not come back on the way. */
  const leave = (said = "") => { quiet(); setHeard(said); v.stop(); v.closeMic(); };

  useEffect(() => () => asking.current?.abort(), []);
  useEffect(() => { document.documentElement.lang = kit.guide.tag; }, [kit.guide.tag]);
  useEffect(() => { if (off && v.mic === "on") v.closeMic(); }, [off, v.mic]); // eslint-disable-line react-hooks/exhaustive-deps
  // A note covers the suggestion, so it goes away again, as it does at a place.
  useEffect(() => { if (!note) return; const x = setTimeout(() => setNote(""), 4500); return () => clearTimeout(x); }, [note]);

  async function answer(said: string) {
    const mine = (asking.current = new AbortController()), slow = setTimeout(() => mine.abort("slow"), 14_000);
    const all = (unanswered.current = `${unanswered.current} ${said}`.trim().slice(-400));
    setHeard(all); setThinking(true); setOffer(null);
    let why: Why = "failed";
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, signal: mine.signal, body: JSON.stringify({ map: true, text: all, language, offered: offered() }) });
      if (!r.ok) { why = await whyNot(r); throw new Error(why); }
      const a: Said = await r.json();
      if (asking.current !== mine) return;
      unanswered.current = "";
      setThinking(false);
      if (a.speaks && kit.offers[a.speaks]) setOffer(a.speaks);
      onAnswer(a, all);
    } catch {
      if (asking.current !== mine || (mine.signal.aborted && mine.signal.reason !== "slow")) return;
      unanswered.current = ""; setThinking(false); sorry(why);
    } finally { clearTimeout(slow); }
  }
  return { v, line, note, heard, thinking, offer, off, say, quiet, leave };
}
export type MapTalk = ReturnType<typeof useMapTalk>;
