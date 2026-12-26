"use client";
import { useState, type ReactNode } from "react";

/** Asks for the button inside it to be pressed: an arrow above it, a soft ring, and a gentle move up and down.
 *  `on`: it is the visitor's turn. It rests while the button is hovered or was reached with the Tab key.
 *  A page that uses it keeps room for the arrow. See "Nudge" in visit.css. */
export default function Nudge({ on, children }: { on: boolean; children: ReactNode }) {
  // The page also moves the focus by itself after a press. Only the Tab key means that the visitor found the button.
  const [found, setFound] = useState(false);
  return (
    <span className="nudge" data-on={on && !found} onKeyUp={(e) => { if (e.key === "Tab") setFound(true); }} onBlur={() => setFound(false)}>
      <svg viewBox="0 0 28 22" aria-hidden="true"><path d="M9.5 2h9v7h7L14 20 2.5 9h7z" /></svg>
      {children}
    </span>
  );
}
