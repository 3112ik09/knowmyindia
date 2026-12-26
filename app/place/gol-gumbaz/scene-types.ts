/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // not started yet: the whole building from outside
  | "arrive"  // the same, with the guide talking in front of it
  | "ready"   // inside the gallery: the guide and the visitor's spot at the wall, the friend far across the round gallery
  | "shout"   // a loud voice: echoes bounce about in a jumble and fill the dome. Then onJumbled()
  | "whisper" // the whisper runs along the round wall to the friend. Then onHeard()
  | "heard"   // close to the friend, who is delighted and is talking
  | "why"     // the gallery again, the guide large enough to be a talking character, the sound's path still faintly drawn on the wall
  | "done";   // the whole building from outside again, with warm lamp yellow in it

export type SceneProps = {
  who: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  /** Who is talking now, so that person can move a little. */
  talking: "guide" | "second" | null;
  label: string; // description for screen readers
  onJumbled: () => void;
  onHeard: () => void;
};
