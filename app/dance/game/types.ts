import type { Cues } from "@/lib/dance/rhythm";

export type Phase =
  | "waiting" // not started yet: the lamp, and dancers who wait very still
  | "arrive"  // the same, while the guide says where we are
  | "job"     // the guide says what to do
  | "watch"   // the drum plays the example
  | "turn"    // the visitor gives the beats back
  | "next"    // the guide is happy, and the next round is quicker
  | "lead"    // the guide says that the visitor leads now
  | "leading" // about ten seconds of any beat they like
  | "finale"  // one big moment, without words
  | "win"     // the guide is delighted
  | "ask"     // the question
  | "done";   // the stamp

export type StageProps = {
  who: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  talking: boolean;
  label: string; // description for screen readers
  /** Beats, new dancers and stumbles, as they happen. The stage reads them for every picture it draws. */
  cues: Cues;
  /** Dancers on the stage before the first beat. */
  start: number;
  /** How many beats a round has, and how many are lit now. */
  beats: number;
  lit: number;
  /** Everyone who has come so far, out of all who can. */
  joined: number;
  all: number;
  /** The stage was tapped. */
  onTap: () => void;
};
