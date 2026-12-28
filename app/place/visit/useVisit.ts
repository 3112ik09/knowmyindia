"use client";
// What every place shares: who speaks, asking the guide, interrupting, and moving from moment to moment.
import { useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/languages";
import { addStamp } from "@/lib/stamps";
import type { Content, Kit, StoryId } from "@/lib/content";
import type { SignedLine } from "@/lib/story";
import { useVoice, type VoiceOptions } from "@/lib/voice/useVoice";
import { whyNot, type Why } from "@/lib/voice/why";

type LineId<S extends StoryId> = keyof Content[S]["lines"] & string;
/** What the guide should know about how far the visitor is. See lib/guide.ts. */
type Stage = "before" | "read" | "after";
type Answer = { line: SignedLine; understood: "yes" | "partly" | "no" | "not_an_answer"; speaks?: Language; mock: boolean; judge?: "prism" | "105b"; checked: boolean };
/** What really happened for one reply. See How.tsx. */
export type Known = Pick<Answer, "line" | "understood" | "mock" | "judge" | "checked"> & { words: string; by: "voice" | "typing"; /** The live voice was really heard. */ voiced: boolean; /** The visitor was answering a question. */ judged: boolean };

/** Monuments end with a question. A dance or an instrument leaves all of this out: then nothing is ever judged or solved. */
type Asking<P extends string, S extends StoryId> = {
  /** The moment when the visitor explains. Only then can an answer be right. */
  asks: P;
  /** The guide's line for a right answer. */
  praise: LineId<S>;
  /** Moments, besides `asks`, that are not "before". */
  stage?: Partial<Record<P, Stage>>;
} | { asks?: undefined; praise?: undefined; stage?: undefined };

export type VisitOptions<P extends string, S extends StoryId> = Asking<P, S> & {
  place: S;
  /** The visitor's own guide and their words. `off`: the page was opened with live calls switched off. */
  kit: Kit & { off?: boolean };
  /** The first moment of the visit. */
  first: P;
  /** The line said in each moment. */
  says: Partial<Record<P, LineId<S>>>;
  /** Moments that move on by themselves when their line ends. */
  next: Partial<Record<P, P>>;
  /** Moments where the guide says the line again after answering something else, because the visitor needs it. */
  repeats?: (p: P) => boolean;
  want: (p: P) => VoiceOptions["want"];
  onClap?: () => void;
  onBeat?: () => void;
  onWhisper?: () => void;
  onShout?: () => void;
  /** Lets a place use the visitor's words itself, such as a time that was read out. Return true if it did. */
  onWords?: (words: string) => boolean;
};

export function useVisit<P extends string, S extends StoryId>(o: VisitOptions<P | "waiting" | "done", S>) {
  type Phase = P | "waiting" | "done";
  type Id = LineId<S>;
  const { language } = o.kit;
  const [phase, setPhaseState] = useState<Phase>("waiting");
  const [line, setLine] = useState<SignedLine | null>(null);
  const [note, setNote] = useState("");
  const [thinking, setThinking] = useState(false);
  const [solved, setSolved] = useState(false);
  const [text, setTextState] = useState("");
  const [unsent, setUnsent] = useState(""); // why the words in the box got no answer. It stays beside the box until they change
  const [offer, setOffer] = useState<Language | null>(null); // they spoke a language that another guide speaks
  const [off, setOff] = useState(!!o.kit.off); // no live calls: only taps, claps and whispers
  const [hinted, setHinted] = useState(false), [blocked, setBlocked] = useState(false); // the ready answers were asked for or have come by themselves; the browser refuses the microphone
  const [known, setKnown] = useState<Omit<Known, "voiced"> | null>(null);
  const tries = useRef(0); // answers in this moment that did not get them on
  const phaseNow = useRef<Phase>(phase), spokeIn = useRef<Phase>(phase);
  const earlier = useRef<string[]>([]);
  const asking = useRef<AbortController | null>(null);
  const typed = useRef(""); // the question that waits for an answer now, while it is still in the box
  const lastId = useRef<Id | undefined>(undefined); // the last written line

  // New buttons appear where the old ones were, so a double tap must not press them too.
  const [settling, setSettling] = useState(false);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const guard = () => { setSettling(true); clearTimeout(settle.current); settle.current = setTimeout(() => setSettling(false), 450); };
  const setPhase = (p: Phase) => { phaseNow.current = p; setPhaseState(p); tries.current = 0; setHinted(false); guard(); };
  /** Shows the ready answers. They appear where the button was, so the same guard holds. */
  const hint = () => { if (hinted) return; setHinted(true); guard(); };
  /** After two tries the ready answers come by themselves. */
  const missed = () => { if (++tries.current >= 2) hint(); };
  const setDone = (s: boolean) => { setSolved(s); guard(); };
  const hush = (why?: "more") => { asking.current?.abort(why); typed.current = ""; setThinking(false); };

  const wanted = phase === "waiting" || phase === "done" ? "nothing" : o.want(phase);
  const reason = (why: Why) => o.kit.words.common[why === "busy" ? "resting" : "broken"];
  /** Says kindly why there is no answer. When live calls are off, the page itself says so for the rest of the visit: see Frame. */
  const sorry = (why: "silent" | Why) => { if (why === "busy") hint(); if (why === "off") setOff(true); else setNote(why === "silent" ? o.kit.words.common.noHear : reason(why)); };

  const v = useVoice({
    place: o.place, language, off,
    want: off && wanted === "talk" ? "nothing" : wanted,
    onClap: () => o.onClap?.(),
    onBeat: () => o.onBeat?.(),
    onWhisper: () => o.onWhisper?.(),
    onShout: () => o.onShout?.(),
    onSpeechStart: () => { spokeIn.current = phaseNow.current; hush("more"); setNote(""); },
    onSpeech: (words) => {
      // Words from an earlier moment must not count as the answer to a question asked since.
      if (spokeIn.current !== phaseNow.current) return;
      ask(words, "voice");
    },
    onSpeechFailed: (why) => {
      if (spokeIn.current !== phaseNow.current) return;
      moveOn();
      missed(); sorry(why);
    },
  });

  const say = (l: SignedLine) => { setLine(l); setNote(""); return v.say(l); };
  const sayId = (id: Id) => { lastId.current = id; return say(lineOf(id)); };
  /** A tap or a new moment: whatever was still being heard or answered no longer counts. */
  const drop = () => { hush(); v.cancel(); };
  /** The same when the moment changes. A typed question that is lost by it stays in the box, and the page says so. */
  const leave = () => { if (typed.current) setUnsent(reason("failed")); drop(); };
  const lineOf = (id: Id) => o.kit.lines[`${o.place}-${id}`];
  /** Leaves a moment that would otherwise wait for a line that was cut off. */
  function moveOn(quiet = false) { const p = o.next[phaseNow.current]; if (p) void go(p, quiet); return !!p; }

  /** `quiet`: show the line but do not say it, because the visitor is about to type. */
  async function go(p: Phase, quiet = false) {
    leave(); setNote(""); v.stop(); setPhase(p);
    if (p === "done") setKnown(null);
    if (p === "done") { v.closeMic(); addStamp(o.place); }
    const id = o.says[p], after = o.next[p], soon = after && o.says[after];
    if (soon) v.prefetch(lineOf(soon));
    lastId.current = id;
    if (!id) return;
    if (quiet) return setLine(lineOf(id));
    const how = await sayId(id);
    if (how === "done" && phaseNow.current === p) moveOn();
  }

  /** The button, or the tap on the map, starts the visit. */
  function begin() { v.unlock(); if (phaseNow.current === "waiting") void go(o.first); }

  /** Starts something that has no words, such as the sound climbing the hill. */
  function act(p: Phase) { leave(); lastId.current = undefined; v.stop(); v.unlock(); setNote(""); setPhase(p); }

  async function ask(words: string, by: Known["by"] = "typing") {
    words = words.trim().slice(0, 400);
    if (!words) return;
    v.stop(); drop(); setUnsent(""); setKnown(null);
    // Only the words that were sent go away. The visitor may already be typing the next ones.
    const sent = () => setTextState((t) => (t.trimStart().startsWith(words) ? t.trimStart().slice(words.length).trimStart() : t));
    const from = phaseNow.current;
    if (o.onWords?.(words)) { if (phaseNow.current === from) missed(); return sent(); }
    const stage = phaseNow.current === o.asks ? "after" : o.stage?.[phaseNow.current] ?? "before";
    typed.current = text.trim().startsWith(words) ? words : "";
    const mine = (asking.current = new AbortController());
    const slow = setTimeout(() => mine.abort("slow"), 14_000);
    setNote(""); setThinking(true);
    let why: Why = "failed";
    try {
      const r = await fetch("/api/ask", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: mine.signal,
        body: JSON.stringify({ place: o.place, text: words, language: language, stage, earlier: earlier.current }),
      });
      if (!r.ok) { why = await whyNot(r); throw new Error(why); }
      const a: Answer = await r.json();
      if (asking.current !== mine) return;
      earlier.current = [...earlier.current, words].slice(-6);
      typed.current = ""; setThinking(false); sent(); setOffer(a.speaks && o.kit.offers[a.speaks] ? a.speaks : null);
      if (o.asks !== undefined && stage === "after" && a.understood === "yes") {
        if (phaseNow.current !== o.asks) setPhase(o.asks); // explained before being asked
        lastId.current = o.praise; setDone(true);
      } else missed();
      setKnown({ line: a.line, understood: a.understood, mock: a.mock, judge: a.judge, checked: a.checked, words, by, judged: o.asks !== undefined && stage === "after" });
      const p = phaseNow.current;
      if ((await say(a.line)) === "done" && !moveOn() && phaseNow.current === p && lastId.current && o.repeats?.(p)) void sayId(lastId.current);
    } catch {
      // They went on talking before the reply came, so the first part still counts.
      if (mine.signal.reason === "more") earlier.current = [...earlier.current, words].slice(-6);
      if (asking.current !== mine || (mine.signal.aborted && mine.signal.reason !== "slow")) return;
      const inBox = !!typed.current;
      missed();
      typed.current = ""; setThinking(false);
      // The words are still in the box, so the visitor can send them again: the game waits, as it does while they type.
      if (inBox && why !== "off") { typing(); if (why === "busy") hint(); setUnsent(reason(why)); return; }
      moveOn(); sorry(why);
    } finally { clearTimeout(slow); }
  }

  /** A ready answer was tapped. */
  function pick(id: Id) { drop(); setKnown(null); v.unlock(); if (id === o.praise) setDone(true); sayId(id); }
  function again() { setDone(false); setKnown(null); setText(""); earlier.current = []; void go(o.first); }
  /** The visitor is about to type, so the guide goes quiet. A moment without words, such as a tune, would take the text box away, so it waits. So does a question that is still being answered. */
  function typing() { if (typed.current) return v.stop(); const p = o.next[phaseNow.current]; if (!p || !o.says[p] || !moveOn(true)) v.stop(); }

  /** The words in the box. They may start typing in a box that was already open, while the guide talks. The end of that line must not carry the game away either. */
  function setText(t: string) { setTextState(t); setUnsent(""); if (!t.trimStart().startsWith(typed.current)) typed.current = ""; if (t.trim() && v.state === "speaking") typing(); }

  useEffect(() => () => { asking.current?.abort(); clearTimeout(settle.current); }, []);
  // The tap on the map already started the visit. A page opened from a link has had no tap yet, so the browser would block the voice.
  useEffect(() => {
    if (!navigator.userActivation?.hasBeenActive) return;
    const start = setTimeout(() => begin(), 50);
    return () => clearTimeout(start);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // With live calls off, the mic is only for claps and whispers. It does not stay open when it hears nothing.
  useEffect(() => { if (off && wanted === "talk" && v.mic === "on") v.closeMic(); }, [off, wanted, v.mic]); // eslint-disable-line react-hooks/exhaustive-deps
  // The browser may have refused the microphone long ago. Not every browser tells, and then we know it after the first press on Speak.
  useEffect(() => {
    let on = true;
    navigator.permissions?.query({ name: "microphone" as PermissionName }).then((p) => { if (on && p.state === "denied") setBlocked(true); }, () => {});
    return () => { on = false; };
  }, []);
  // A note covers the guide's line, so it goes away again.
  useEffect(() => { if (!note) return; const x = setTimeout(() => setNote(""), 4500); return () => clearTimeout(x); }, [note]);

  const status = v.state === "hearing" ? "hearing" as const : thinking || v.state === "thinking" ? "thinking" as const : null;
  return {
    place: o.place, phase, phaseNow, line, note, status, solved, settling, offer, text, setText, unsent, voice: v,
    speaker: !status && !note && v.state === "speaking" && line ? line.who : null,
    off,
    /** A clap, a beat or a whisper works now. The browser hears those itself. */
    hears: wanted === "clap" || wanted === "beat" || wanted === "whisper",
    asksNow: phase === o.asks && !solved,
    /** The ready answers are on the page, and not behind the button. */
    showing: hinted || off || blocked || v.mic === "refused", hint,
    /** Nobody is talking and the buttons take a press. */
    yourTurn: v.state === "quiet" && !thinking && !settling,
    known: known && { ...known, voiced: v.sounded.includes(known.line.mark) },
    prefetch: (id: Id) => v.prefetch(lineOf(id)),
    say: (id: Id) => { drop(); return sayId(id); }, go, begin, act, ask, pick, again, typing,
  };
}
export type Visit = Omit<ReturnType<typeof useVisit<string, StoryId>>, "go" | "phaseNow" | "say" | "prefetch" | "pick" | "act">;
