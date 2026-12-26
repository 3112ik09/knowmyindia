import type { Way } from "@/lib/stories/daulatabad";

/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // language not picked yet: the passage, and Tukaram with his lamp
  | "greet" | "job" // he says where we are and what to do
  | "turn1" | "turn2" | "turn3" | "turn4" // a fork, a clue, and the visitor says left or right
  | "wall1" | "wall2" | "wall3" | "wall4" // the wrong way at that turn: a dead end, bats, a dim lamp
  | "light"   // the way out opens and daylight fills the picture
  | "why"     // Tukaram asks why a fort would want this
  | "done";   // outside, under the fort

export type SceneProps = {
  phase: Phase;
  talking: "guide" | null;
  label: string; // description for screen readers
  /** One of the two openings was tapped. Only during a turn. The buttons below do the same. */
  onWay: (w: Way) => void;
};
