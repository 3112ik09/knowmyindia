import type { RefObject } from "react";

export type Phase =
  | "waiting" // not started yet. The first touch starts the visit
  | "arrive"  // touch it! Every part sounds and moves
  | "origin"  // a short story: where it comes from
  | "player"  // and someone who played it
  | "speak"   // the guide says the pattern
  | "show"    // the instrument plays the pattern, note by note
  | "turn"    // the visitor says it, or plays it. Any try is welcome
  | "answer"  // the instrument plays what the visitor did
  | "spoke"   // sound, movement and light, and an invitation
  | "yours"   // the visitor's own tune
  | "done";   // the stamp

/** What a picture can do, straight on the page and without waiting for React. */
export type Strings = {
  /** Shows that this part sounds. `at` is where the finger was, in pixels of the picture. */
  strike: (part: string, at?: { x: number; y: number }) => void;
};
/** Every instrument's picture takes these. It draws the instrument and says which part was touched. */
export type PictureProps = {
  ref: RefObject<Strings | null>;
  who: string; // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  /** The lights are on: the visitor has done it, or their own tune is playing. */
  lit: boolean;
  talking: boolean;
  label: string; // the whole picture, for screen readers
  /** What each body and each note is called, in the visitor's language. */
  names: Record<string, string>;
  /** The names of the notes are written on the instrument from the moment the guide has said them. */
  named: boolean;
  onTouch: (part: string, at?: { x: number; y: number }) => void;
};
