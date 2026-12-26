/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // not started yet: the pillared hall in evening light
  | "arrive"  // the same, while the guide says where we are
  | "greet"   // close to five stone columns, thin to thick. The guide talks
  | "listen"  // the guide plays the tune. `lit` says which column sounds
  | "play"    // the visitor taps columns to copy it
  | "wrong"   // a wrong note: the guide is kind about it
  | "tune"    // the whole tune plays, and the carved dancers on the wall move
  | "cheer"   // the guide is delighted, the dancers settle
  | "why"     // the guide asks why the notes differ. The different thicknesses must be easy to see
  | "done";   // the hall again, lit

export type SceneProps = {
  who: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  talking: "guide" | null;
  label: string; // description for screen readers
  /** The column that is sounding now, or null. 0 is the thinnest, 4 the thickest. */
  lit: number | null;
  /** Counts every note, so the same column can ring twice in a row. */
  beat: number;
  /** How many notes of the tune the visitor has right so far, 0 to 3. */
  right: number;
  /** A column was tapped. Only in "play". */
  onColumn: (i: number) => void;
};
