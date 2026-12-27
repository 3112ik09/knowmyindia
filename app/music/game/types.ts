import type { RefObject } from "react";

export type Phase =
  | "waiting" // not started yet. The first touch starts the visit
  | "arrive"  // touch it! Every part sounds and moves
  | "job"     // the guide says the pattern
  | "show"    // the instrument plays the pattern, note by note
  | "turn"    // the visitor says it, or plays it
  | "answer"  // the instrument plays what the visitor said
  | "wrong"   // the guide is kind about it. Then "show" again
  | "win"     // sound, movement and light
  | "ask"     // the question
  | "free"    // play as long as you like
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
  talking: boolean;
  label: string; // the whole picture, for screen readers
  /** What each body and each note is called, in the visitor's language. */
  names: Record<string, string>;
  /** The names of the notes are written on the instrument from the moment the guide has said them. */
  named: boolean;
  onTouch: (part: string, at?: { x: number; y: number }) => void;
};
