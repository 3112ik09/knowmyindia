// The dances. The game in app/dance/game is the same for all of them: a new dance is an entry here, a stage and its dancers.
import type { Song } from "./music";

export type Dance = {
  /** Its id in lib/places.ts and in content/. */
  id: "garba" | "bhangra" | "bihu" | "bharatanatyam" | "ghoomar" | "cheraw" | "dollu-kunitha";
  /** How many are there before the visitor joins, and when it is full. Dancers, or lamps: the Stage decides what they are. */
  start: number;
  full: number;
  /** So many come in together. */
  together: number;
  /** A clap brings people in at most this often, in ms. So fast tapping does not end the dance early, and slow clapping still fills the circle. */
  joinEvery: number;
  /** The beat changes by itself when so many have come. The first is 0. */
  changesAt: number[];
  song: Song;
};

const _ = null;
export const GARBA: Dance = {
  id: "garba", start: 4, full: 16, together: 2, joinEvery: 2500, changesAt: [0, 8, 12],
  song: {
    base: 262, pulses: 3,
    // Our own tune. One entry is a third of a beat: a note in half-steps above the base, or a rest that lets the last note ring on.
    tune: [
      7, _, 9, 12, _, 9, 7, _, 4, 7, _, _, /**/ 4, _, 7, 9, _, 7, 4, _, 2, 0, _, _,
      12, _, 12, 14, _, 12, 9, _, 12, 9, 7, _, /**/ 4, _, 7, 9, 7, 4, 2, _, 4, 0, _, _,
    ],
    // Each step is quicker and richer. A pattern is as long as it likes and starts again. x is a hit, o a soft one.
    steps: [
      { beat: 640, dha: "x..o..", tin: "..o..x", clap: "x.....", bell: "", loud: 0.72 },
      { beat: 540, dha: "x.oo..x..o.o", tin: "..xo.x..xoox", clap: "x..x..", bell: "x..o..", loud: 0.86 },
      { beat: 450, dha: "x.ox..x.oo.o", tin: ".oxoox.oxoxx", clap: "x..x..", bell: "x.ox.o", loud: 1 },
      { beat: 390, dha: "x.ox.o", tin: ".oxoox", clap: "x..x..", bell: "xoxxox", loud: 1 },
    ],
  },
};
