// Words that change gently through a few languages. The welcome and the guides page share them.
import { useEffect, useState } from "react";

/** The words stay this long in each language. The browser's own language has two turns, so that there is time to read. */
const EACH = 4000;
/** So many languages take turns, the browser's own among them. More would take too long to come round. */
const TURNS = 5;

/** The languages that take turns, the browser's own first, and the one to show now. */
export function useTurns<T extends { tag: string }>(open: T[], first: string, on: boolean) {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = setInterval(() => { if (!document.hidden) setBeat((b) => b + 1); }, EACH);
    return () => clearInterval(next);
  }, [on]);
  const at = Math.max(0, open.findIndex((w) => w.tag === first)), turns = Array.from({ length: Math.min(TURNS, open.length) }, (_, i) => open[(at + i) % open.length]);
  return { turns, now: turns[Math.max(0, beat - 1) % turns.length].tag };
}
/** They all lie on top of each other, so the longest always has room. Only the browser's own language is read out, and only once. */
export const Stack = ({ words, now, first }: { words: { tag: string; text: string }[]; now: string; first: string }) =>
  <>{words.map((w) => <span key={w.tag} lang={w.tag} data-now={w.tag === now} aria-hidden={w.tag !== first}>{w.text}</span>)}</>;
