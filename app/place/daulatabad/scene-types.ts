import type { Way } from "@/lib/stories/daulatabad";

/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // not started yet: outside, under the fort
  | "arrive"  // the same, while the guide says where we are
  | "greet" | "job" // inside, with the lamp: the story and the job
  | "turn1" | "turn2" | "turn3" | "turn4" // a fork, a clue, and the visitor says left or right
  | "wall1" | "wall2" | "wall3" | "wall4" // the wrong way at that turn: a dead end, bats, a dim lamp
  | "light"   // the way out opens and daylight fills the picture
  | "why"     // the guide asks why a fort would want this
  | "done";   // outside, under the fort

export type SceneProps = {
  who: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  talking: "guide" | null;
  label: string; // description for screen readers
  /** One of the two openings was tapped. Only during a turn. The buttons below do the same. */
  onWay: (w: Way) => void;
};
