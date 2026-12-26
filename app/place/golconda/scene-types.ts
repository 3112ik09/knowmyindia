/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting"   // not started yet: the guide on the road, still
  | "arrive"    // a look at the pavilion, then the view draws back to the whole hill
  | "imagine"   // the guide on the road, before the messenger comes
  | "messenger" // the messenger runs in from the left and stops by the guide
  | "road"      // both on the road, waiting for a clap
  | "clapRoad"  // the guide claps, rings scatter and fade. Then onScattered()
  | "fail"      // still on the road, the dome invites a tap
  | "dome"      // the guide under the dome, waiting for a clap
  | "clapDome"  // the view follows the sound up the hill, the lamp lights. Then onLit()
  | "top"       // close view of the lit pavilion, with the guide there, asking
  | "done";     // the whole hill again, lamp still lit

export type SceneProps = {
  who: string;        // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  /** Who is talking now, so that person can move a little. */
  talking: "guide" | "second" | null;
  label: string;      // description for screen readers
  domeLabel: string;  // name of the tappable dome
  seconds: string;    // "{n} s", for the counter that climbs with the sound
  onDome: () => void; // the dome was tapped. Only offered in "fail"
  onScattered: () => void;
  onLit: () => void;
};
