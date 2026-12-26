/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting"   // language not picked yet: Bashir on the road, still
  | "messenger" // the messenger runs in from the left and stops by Bashir
  | "road"      // both on the road, waiting for a clap
  | "clapRoad"  // Bashir claps, rings scatter and fade. Then onScattered()
  | "fail"      // still on the road, the dome invites a tap
  | "dome"      // Bashir under the dome, waiting for a clap
  | "clapDome"  // the view follows the sound up the hill, the lamp lights. Then onLit()
  | "top"       // close view of the lit pavilion, with Bashir there, asking
  | "done";     // the whole hill again, lamp still lit

export type SceneProps = {
  phase: Phase;
  /** Who is talking now, so that person can move a little. */
  talking: "guide" | "messenger" | null;
  label: string;      // description for screen readers
  domeLabel: string;  // name of the tappable dome
  onDome: () => void; // the dome was tapped. Only offered in "fail"
  onScattered: () => void;
  onLit: () => void;
};
