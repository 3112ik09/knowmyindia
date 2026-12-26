/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // language not picked yet: the whole building from outside
  | "ready"   // inside the gallery: Fatima and the visitor's spot at the wall, the friend far across the round gallery
  | "shout"   // a loud voice: echoes bounce about in a jumble and fill the dome. Then onJumbled()
  | "whisper" // the whisper runs along the round wall to the friend. Then onHeard()
  | "heard"   // close to the friend, who is delighted and is talking
  | "why"     // the gallery again, Fatima large enough to be a talking character, the sound's path still faintly drawn on the wall
  | "done";   // the whole building from outside again, with warm lamp yellow in it

export type SceneProps = {
  phase: Phase;
  /** Who is talking now, so that person can move a little. */
  talking: "guide" | "friend" | null;
  label: string; // description for screen readers
  onJumbled: () => void;
  onHeard: () => void;
};
