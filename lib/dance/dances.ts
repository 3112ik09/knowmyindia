// The dances. The game in app/dance/game is the same for all of them: a new dance is an entry here, a stage and its dancers.
export type Dance = {
  /** Its id in lib/places.ts and in content/. */
  id: "garba";
  /** Beats the drum plays, and the visitor gives back. */
  beats: number;
  /** The time between two beats in each round, in ms. Each round is a little quicker. */
  rounds: number[];
  /** Dancers on the stage before the first beat. Then each beat of a round brings one more. */
  start: number;
  /** How long the visitor leads, in ms. Only the time in which they keep a beat counts. */
  lead: number;
};
export const GARBA: Dance = { id: "garba", beats: 4, rounds: [720, 580, 460], start: 4, lead: 10_000 };
