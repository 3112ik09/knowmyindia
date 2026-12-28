"use client";
// "How did Asha know?": what the app heard, how the answer was judged, and which Sarvam product did each step. Only steps that really ran for this reply.
import type { Kit } from "@/lib/content";
import { stepsOf } from "@/lib/how";
import type { Known } from "./useVisit";

export default function How({ known, kit }: { known: Known; kit: Kit }) {
  const { how, common } = kit.words;
  return (
    <details className="how">
      <summary>{how.ask}</summary>
      <ol>
        {stepsOf(known).map((s) => <li key={s.label}><b>{how[s.label]}</b>{s.quote !== undefined && <span>“{s.quote}” </span>}{s.value && <span>{how[s.value]}</span>}{s.by && <> <mark lang="en">{s.by}</mark></>}{s.checked && <small>{how.checked}</small>}</li>)}
        {known.mock && <li>{common.practice}</li>}
      </ol>
    </details>
  );
}
