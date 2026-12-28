"use client";
// The ready answers to a guide's question. They wait behind a small button, so that the visitor thinks first. `visit.showing` says when they come by themselves.
import type { ReactNode } from "react";
import type { Visit } from "./useVisit";

export default function Answers({ visit, label, children }: { visit: Pick<Visit, "showing" | "hint">; label: string; children: ReactNode }) {
  return visit.showing ? <>{children}</> : <button type="button" className="hint" aria-expanded="false" onClick={visit.hint}>{label}</button>;
}
