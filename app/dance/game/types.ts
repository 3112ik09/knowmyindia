import type { Cues } from "@/lib/dance/rhythm";

export type Phase =
  | "waiting"  // not started yet
  | "arrive"   // the guide says where we are. A few people already dance.
  | "invite"   // would you like to join in?
  | "watching" // not now: the dance goes on, and they can join at any time
  | "dance"    // the visitor claps, and people come
  | "finale"   // the full circle whirls, without words
  | "full"     // the guide is delighted
  | "done";    // the stamp

export type StageProps = {
  who: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  talking: boolean;
  label: string; // description for screen readers
  /** Claps, beats and new dancers, as they happen. The stage reads them for every picture it draws. */
  cues: Cues;
  /** Dancers in the circle before the visitor joins. */
  start: number;
  /** Everyone who has come so far, out of all who can. */
  joined: number;
  all: number;
  /** The step of the music, from 0. */
  step: number;
  /** The buttons and labels of this dance (`ui` in content/), for a stage that names what it shows. */
  names: Record<string, string>;
  /** The stage was tapped, at this point of the picture. */
  onTap: (at: { x: number; y: number }) => void;
};
