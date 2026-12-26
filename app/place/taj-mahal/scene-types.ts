import type { Lean } from "@/lib/stories/taj-mahal";

/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // not started yet: the real Taj and its pool in the early morning
  | "arrive"  // the same, while the guide says where we are
  | "greet"   // the guide's table with the clay model on it, the real Taj far behind. A choice already counts
  | "choose"  // the same, the visitor says how the towers should stand
  | "shake"   // the towers take that lean and the table shakes. No words
  | "fellIn"  // they leaned in: one dropped on the clay tomb
  | "fellAny" // they stood straight: one fell away and one hit the clay tomb
  | "safe"    // they leaned out: all four fell away, the clay tomb is whole
  | "why"     // the same, while the guide asks why
  | "done";   // the real Taj again, with the sun up

export type SceneProps = {
  guide: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  talking: "guide" | null;
  label: string; // description for screen readers
  /** The lean that was chosen last. Used from "shake" on. */
  lean: Lean;
};
