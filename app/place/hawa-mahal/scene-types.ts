/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // not started yet: the pink front of the palace from the street
  | "arrive"  // the same, while the guide says where we are
  | "greet"   // inside, hot, everything shut. Windows can already be opened
  | "room"    // the same, the visitor opens windows
  | "seen"    // the big window is open: air comes in, but the people in the market look up and point
  | "cool"    // the small windows are open: the cloth dances, the room is cool, nobody outside notices
  | "why"     // the guide asks why. The small windows are still open
  | "done";   // the front from the street again, windows lit

export type SceneProps = {
  guide: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  talking: "guide" | null;
  label: string; // description for screen readers
  /** Which of the small windows are open. Always WINDOWS long. */
  open: boolean[];
  /** A small window was tapped, or a finger was dragged over it. Only in "greet" and "room". Calling it for an open one does nothing. */
  onSmall: (i: number) => void;
  /** The big window was tapped. Only in "greet" and "room". */
  onBig: () => void;
};
