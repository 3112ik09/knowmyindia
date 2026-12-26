"use client";
// What every place shares: who speaks, asking the guide, interrupting, switching language, and moving from moment to moment.
import { useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/languages";
import { addStamp } from "@/lib/stamps";
import { COMMON } from "@/lib/stories/common";
import type { SignedLine } from "@/lib/story";
import { useVoice, type VoiceOptions } from "@/lib/voice/useVoice";

export type Lines<L extends Language, Id extends string> = Record<L, Record<Id, SignedLine>>;
type Answer = { line: SignedLine; understood: "yes" | "partly" | "no" | "not_an_answer"; error?: string };

export type VisitOptions<P extends string, L extends Language, Id extends string> = {
  place: string;
  languages: L[];
  lines: Lines<L, Id>;
  /** The first moment after the language is picked. */
  first: P;
  /** The line said in each moment. */
  says: Partial<Record<P, Id>>;
  /** Moments that move on by themselves when their line ends. */
  next: Partial<Record<P, P>>;
  /** The moment when the visitor explains. Only then can an answer be right. */
  asks: P;
  /** The guide's line for a right answer. */
  praise: Id;
  want: (p: P) => VoiceOptions["want"];
  onClap?: () => void;
  onWhisper?: () => void;
  /** Lets a place use the visitor's words itself, such as a time that was read out. Return true if it did. */
  onWords?: (words: string) => boolean;
};

export function useVisit<P extends string, L extends Language, Id extends string>(o: VisitOptions<P | "waiting" | "done", L, Id>) {
  type Phase = P | "waiting" | "done";
  const [language, setLanguage] = useState<L>(o.languages[0]);
  const [phase, setPhaseState] = useState<Phase>("waiting");
  const [line, setLine] = useState<SignedLine | null>(null);
  const [note, setNote] = useState("");
  const [thinking, setThinking] = useState(false);
  const [solved, setSolved] = useState(false);
  const [text, setText] = useState("");
  const phaseNow = useRef<Phase>(phase), languageNow = useRef(language), solvedNow = useRef(solved), spokeIn = useRef<Phase>(phase);
  const earlier = useRef<string[]>([]);
  const asking = useRef<AbortController | null>(null);

  // New buttons appear where the old ones were, so a double tap must not press them too.
  const [settling, setSettling] = useState(false);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const guard = () => { setSettling(true); clearTimeout(settle.current); settle.current = setTimeout(() => setSettling(false), 450); };
  const setPhase = (p: Phase) => { phaseNow.current = p; setPhaseState(p); guard(); };
  const setDone = (s: boolean) => { solvedNow.current = s; setSolved(s); guard(); };
  const hush = () => { asking.current?.abort(); setThinking(false); };

  const v = useVoice({
    place: o.place,
    want: phase === "waiting" || phase === "done" ? "nothing" : o.want(phase),
    onClap: () => o.onClap?.(),
    onWhisper: () => o.onWhisper?.(),
    onSpeechStart: () => { spokeIn.current = phaseNow.current; hush(); setNote(""); },
    onSpeech: (words, heard) => {
      // The visitor chose to speak another of the guide's languages, so the guide follows.
      const l = o.languages.find((x) => x === heard);
      if (l) choose(l);
      // Words from an earlier moment must not count as the answer to a question asked since.
      if (spokeIn.current === phaseNow.current) ask(words);
    },
    onSpeechFailed: (why) => {
      if (spokeIn.current !== phaseNow.current) return;
      moveOn();
      setNote(COMMON[why === "silent" ? "noHear" : "broken"][languageNow.current]);
    },
  });

  const say = (l: SignedLine) => { setLine(l); setNote(""); return v.say(l); };
  const lineOf = (id: Id) => o.lines[languageNow.current][id];
  function choose(l: L) { languageNow.current = l; setLanguage(l); document.documentElement.lang = l.slice(0, 2); }
  /** Leaves a moment that would otherwise wait for a line that was cut off. */
  function moveOn(quiet = false) { const p = o.next[phaseNow.current]; if (p) void go(p, quiet); return !!p; }

  /** `quiet`: show the line but do not say it, because the visitor is about to type. */
  async function go(p: Phase, quiet = false) {
    hush(); setNote(""); setText(""); v.stop(); setPhase(p);
    if (p === "done") { v.closeMic(); addStamp(o.place); }
    const id = o.says[p], after = o.next[p], soon = after && o.says[after];
    if (soon) v.prefetch(lineOf(soon));
    if (!id) return;
    if (quiet) return setLine(lineOf(id));
    const how = await say(lineOf(id));
    if (how === "done" && phaseNow.current === p) moveOn();
  }

  /** Picks a language. The first time, that tap also starts the visit. Later, the guide says his line again. */
  function begin(l: L) {
    v.unlock(); choose(l);
    const p = phaseNow.current;
    if (p === "waiting") return void go(o.first);
    if (o.next[p]) return void go(p);
    const id = solvedNow.current && p === o.asks ? o.praise : o.says[p];
    hush();
    if (id) say(lineOf(id));
  }

  /** Starts something that has no words, such as the sound climbing the hill. */
  function act(p: Phase) { hush(); v.stop(); v.unlock(); setNote(""); setPhase(p); }

  async function ask(words: string) {
    words = words.trim().slice(0, 400);
    if (!words) return;
    v.stop(); hush();
    if (o.onWords?.(words)) return setText("");
    const after = phaseNow.current === o.asks;
    const mine = (asking.current = new AbortController());
    const slow = setTimeout(() => mine.abort("slow"), 14_000);
    setNote(""); setThinking(true);
    try {
      const r = await fetch("/api/ask", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: mine.signal,
        body: JSON.stringify({ place: o.place, text: words, language: languageNow.current, stage: after ? "after" : "before", earlier: earlier.current }),
      });
      const a: Answer = await r.json();
      if (asking.current !== mine) return;
      if (!r.ok) throw new Error(a.error);
      earlier.current = [...earlier.current, words].slice(-3);
      setThinking(false); setText("");
      if (after && a.understood === "yes") setDone(true);
      if ((await say(a.line)) === "done") moveOn();
    } catch {
      if (asking.current !== mine || (mine.signal.aborted && mine.signal.reason !== "slow")) return;
      setThinking(false); moveOn();
      setNote(COMMON.broken[languageNow.current]);
    } finally { clearTimeout(slow); }
  }

  /** A ready answer was tapped. */
  function pick(id: Id) { hush(); v.unlock(); if (id === o.praise) setDone(true); say(lineOf(id)); }
  function again() { setDone(false); earlier.current = []; void go(o.first); }
  /** The visitor is about to type, so the guide goes quiet. */
  function typing() { if (!moveOn(true)) v.stop(); }

  useEffect(() => () => { asking.current?.abort(); clearTimeout(settle.current); }, []);
  // A note covers the guide's line, so it goes away again.
  useEffect(() => { if (!note) return; const x = setTimeout(() => setNote(""), 4500); return () => clearTimeout(x); }, [note]);

  const status = v.state === "hearing" ? "hearing" as const : thinking || v.state === "thinking" ? "thinking" as const : null;
  return {
    place: o.place, language, languages: o.languages, phase, phaseNow, line, note, status, solved, settling, text, setText, voice: v,
    speaker: !status && !note && v.state === "speaking" && line ? line.who : null,
    asksNow: phase === o.asks && !solved,
    prefetch: (id: Id) => v.prefetch(lineOf(id)),
    say: (id: Id) => say(lineOf(id)), go, begin, act, ask, pick, again, typing,
  };
}
export type Visit = Omit<ReturnType<typeof useVisit<string, Language, string>>, "begin" | "go" | "phaseNow" | "say" | "prefetch" | "pick" | "act"> & { begin(l: never): void };
