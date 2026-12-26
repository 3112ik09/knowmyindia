/** What the picture should show now. Play.tsx decides it, Scene.tsx draws it. */
export type Phase =
  | "waiting" // not started yet: the temple with its great wheel
  | "arrive"  // the same, while the guide says where we are
  | "ready"   // close to one wheel. The visitor drags the sun, and the shadow moves with it
  | "read"    // the sun has been let go. The shadow is on a spoke, and the visitor reads the time
  | "why"     // the time was read: the reading is shown in lamp yellow, the guide asks why it works
  | "done";   // the temple again, lit by the sun

/** The time shown, from 6 (sunrise side) to 18 (sunset side). 7.5 is half past seven. */
export type Hour = number;

export type SceneProps = {
  who: string;      // which guide to draw, from app/guide/Figure.tsx
  phase: Phase;
  talking: "guide" | null;
  label: string;    // description for screen readers
  sunLabel: string; // name of the draggable sun
  hour: Hour;
  ends: [string, string]; // what the two ends of the rim say: 6 in the morning, 6 in the evening
  hourText: string; // the time in the visitor's language, for the slider's spoken value and for the reading in "why"
  onHour: (h: Hour) => void; // while dragging, or with the arrow keys. Only in "ready"
  onDrop: () => void;        // Enter was pressed on the sun. Only in "ready"
};
