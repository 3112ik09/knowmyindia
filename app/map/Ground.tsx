// The printed label under the monuments: rays, waves, the land and the threads. Nothing here can be tapped.
import { INDIA, ISLETS, MAP, SPOTS } from "@/lib/india-outline";
import { THREADS } from "./stands";

const INK = "#34102f", SALT = "#fff3dc", RED = "#e5432d", DEEP = "#cf3322", SEA = "#7fe8d6", PEACH = "#ffd9a0";
const RAYS = 28;
const rays = Array.from({ length: RAYS }, (_, i) => {
  const at = (k: number) => { const a = ((i * 2 + k) * Math.PI) / RAYS; return `${Math.round(400 + 2600 * Math.cos(a))} ${Math.round(430 + 2600 * Math.sin(a))}`; };
  return `M400 430L${at(0)} ${at(1)}z`;
}).join("");

/** The waves are decoration. In the east they slope down past the land there. Their edge is not a coastline. */
const crest = (from: number, to: number, down = 0) => { const n = (to - from) / 36; return `q18-24 36 ${down / n}`.repeat(n); };
const WAVES = `M-2016 576${crest(-2016, 216)}${crest(216, 360, 48)}${crest(360, 756)}${crest(756, 1188, 144)}${crest(1188, 2592)}V2400H-2016z`;

function Boat({ x, y, k = 1, flip }: { x: number; y: number; k?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`} stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-50 4Q-20 14 52-10Q42 30 14 32H-20Q-42 28-50 4z" fill="#8f2a48" />
      <path d="M-8 6V-74" fill="none" /><path d="M-34-26Q4-66 40-88Q44-40 24-10Q-4-14-34-26z" fill={SALT} /><path d="M-19-36Q10-30 34-34" fill="none" stroke={RED} strokeWidth="7" />
    </g>
  );
}
function Fish({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill={PEACH} stroke={INK} strokeWidth="4.5" strokeLinejoin="round">
      <path d="M-30 0Q0-28 30-2L48-16Q42 0 50 16L30 4Q0 26-30 0z" /><path d="M2-13Q-6 0 3 13M14-9Q8 0 15 9" fill="none" strokeWidth="3.5" /><circle cx="-15" cy="-3" r="3" fill={INK} stroke="none" />
    </g>
  );
}
/** North only: the top of this map is north. */
function Compass({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth="5" strokeLinejoin="round">
      <circle r="46" fill={SALT} /><circle r="33" fill={RED} strokeWidth="4" />
      {[45, 135, 225, 315].map((r) => <path key={r} transform={`rotate(${r})`} d="M0-34L7-7H-7z" fill={PEACH} strokeWidth="3" />)}
      {[90, 180, 270, 0].map((r) => <path key={r} transform={`rotate(${r})`} d={r ? "M0-50L11-11H-11z" : "M0-74L12-11H-12z"} fill={r ? SALT : INK} strokeWidth="4" />)}
      <circle r="8" fill={SEA} strokeWidth="4" />
    </g>
  );
}

export default function Ground() {
  return (
    <svg className="mm-ground" viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="mm-waves" width="72" height="48" patternUnits="userSpaceOnUse">
          <path d="M4 16q16-15 32 0t32 0M-32 40q16-15 32 0t32 0M40 40q16-15 32 0t32 0" fill="none" stroke="#a92420" strokeWidth="4.5" strokeLinecap="round" />
        </pattern>
        <path id="mm-land" d={INDIA} />
      </defs>
      <path d={rays} fill={DEEP} />
      <path d={WAVES} fill={RED} /><path d={WAVES} fill="url(#mm-waves)" />
      <g className="mm-tall"><Boat x={112} y={840} k={0.95} /><Boat x={735} y={885} k={0.8} flip /><Fish x={560} y={1075} /><Compass x={905} y={120} k={0.95} /></g>
      <g className="mm-wide"><Boat x={-420} y={860} k={1.25} /><Boat x={640} y={1035} k={0.95} flip /><Fish x={-250} y={1050} /><Fish x={480} y={960} flip /><g className="mm-roomy"><Compass x={-640} y={1010} k={1.15} /></g></g>

      {/* a clear band of ground, then the plum plate printed a little out of line, then the land */}
      <g strokeLinejoin="round">
        <use href="#mm-land" fill={RED} stroke={RED} strokeWidth="34" />
        <use href="#mm-land" transform="translate(9 11)" fill="#8f2a48" stroke="#8f2a48" strokeWidth="9" />
        <use href="#mm-land" fill={SALT} stroke={INK} strokeWidth="9" />
        <use href="#mm-land" fill={SALT} />
      </g>
      {ISLETS.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="4.5" fill={SALT} stroke={INK} strokeWidth="3" />)}

      {(["tall", "wide"] as const).map((l) => (
        <g key={l} className={`mm-${l}`} fill="none" strokeLinecap="round">
          {Object.entries(THREADS).map(([id, t]) => <g key={id}><path d={t[l]} stroke={INK} strokeWidth="11" /><path d={t[l]} stroke={PEACH} strokeWidth="4.5" strokeDasharray="1 11" /></g>)}
        </g>
      ))}
      {Object.entries(SPOTS).map(([id, [x, y]]) => <circle key={id} cx={x} cy={y} r="11" fill={RED} stroke={INK} strokeWidth="6" />)}
    </svg>
  );
}
