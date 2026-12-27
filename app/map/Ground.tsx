// The printed label under the drawings: rays, waves, the land and the threads. Nothing here can be tapped.
// It holds all three worlds. map.css shows the one the visitor is in, so changing worlds only changes colours and small things.
import { INDIA, ISLETS, MAP } from "@/lib/india-outline";
import type { World } from "@/lib/worlds";
import { DOTS, HUM, THREADS } from "./stands";

import type { CSSProperties } from "react";

const INK = "#34102f", SALT = "#fff3dc", RED = "#e5432d", GROUND = "var(--ground)", SEA = "#7fe8d6", PEACH = "#ffd9a0";
const RAYS = 28;
export const rays = Array.from({ length: RAYS }, (_, i) => {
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
/** The top of this map is north, so that point is red and has the letter. `size` is the letter's, in the compass's own units. */
function Compass({ x, y, k = 1, north, size }: { x: number; y: number; k?: number; north: string; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth="5" strokeLinejoin="round">
      <circle r="46" fill={SALT} /><circle r="36" fill={PEACH} strokeWidth="4" />
      {[45, 135, 225, 315].map((r) => <path key={r} transform={`rotate(${r})`} d="M0-32L7-17 0 0-7-17z" fill="#8f2a48" strokeWidth="3" />)}
      {[90, 180, 270, 0].map((r) => <path key={r} transform={`rotate(${r})`} d="M0-42L11-11 0 0-11-11z" fill={r ? SALT : RED} strokeWidth="4" />)}
      <circle r="8" fill={SEA} strokeWidth="4" />
      <text y="-58" textAnchor="middle" fontSize={size} fontWeight="800" fill={SALT} strokeWidth={size / 5} paintOrder="stroke">{north}</text>
    </g>
  );
}

/** A small lit lamp on the water, for the night of the dances. */
const Diya = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth="5" strokeLinejoin="round"><path d="M-34 0Q0 12 40-6Q30 30 2 30T-34 0z" fill="#c2552f" /><path className="mm-flame" d="M20-6Q8-24 26-46Q42-22 20-6z" fill="#ffc83d" /></g>
);
const Star = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => <path transform={`translate(${x} ${y}) scale(${k})`} d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4z" />;
/** The sound of the drums goes out over the whole country. */
const Hum = ({ at: [x, y] }: { at: [number, number] }) => <g className="mm-hum" fill="none" stroke={SEA} strokeWidth="7">{[1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={x} cy={y} r={150 + i * 175} style={{ "--n": i } as CSSProperties} />)}</g>;

export default function Ground({ north, drawn }: { north: string; /** The ids on the map in each world. */ drawn: Record<World, string[]> }) {
  const worlds = Object.entries(drawn);
  return (
    <svg className="mm-ground" viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="mm-waves" width="72" height="48" patternUnits="userSpaceOnUse">
          <path d="M4 16q16-15 32 0t32 0M-32 40q16-15 32 0t32 0M40 40q16-15 32 0t32 0" fill="none" stroke="var(--wave)" strokeWidth="4.5" strokeLinecap="round" />
        </pattern>
        <path id="mm-land" d={INDIA} />
      </defs>
      <path d={rays} fill="var(--ray)" />
      <path d={WAVES} fill={GROUND} /><path d={WAVES} fill="url(#mm-waves)" />
      <g className="mm-tall"><g className="mm-day"><Boat x={72} y={745} k={0.85} /><Fish x={640} y={1185} flip /></g><Compass x={95} y={150} k={0.95} north={north} size={46} /></g>
      <g className="mm-wide"><g className="mm-day"><Boat x={-390} y={700} k={1.1} /><Boat x={770} y={985} k={0.7} flip /><Fish x={-215} y={690} /></g><g className="mm-roomy"><Compass x={-110} y={140} k={1.05} north={north} size={30} /></g></g>

      <g className="mm-of-dances">
        <g className="mm-tall"><Diya x={60} y={760} /><Diya x={560} y={1130} k={0.8} /><Diya x={880} y={760} k={0.8} /><g fill={PEACH}><Star x={40} y={-60} /><Star x={480} y={-250} k={1.3} /><Star x={560} y={60} /><Star x={930} y={-300} /><Star x={-60} y={330} k={1.2} /><Star x={620} y={230} k={0.8} /></g></g>
        <g className="mm-wide"><Diya x={-270} y={650} k={1.1} /><Diya x={-190} y={790} k={0.9} /><Diya x={620} y={640} /><Diya x={830} y={1060} k={0.9} /><g fill={PEACH}><Star x={-380} y={470} /><Star x={-160} y={400} k={1.2} /><Star x={30} y={170} /><Star x={560} y={70} k={0.9} /><Star x={760} y={190} k={1.3} /><Star x={930} y={90} /><Star x={-60} y={520} k={0.8} /></g></g>
      </g>

      {/* a clear band of ground, then the plum plate printed a little out of line, then the land */}
      <g strokeLinejoin="round">
        <use href="#mm-land" fill={GROUND} stroke={GROUND} strokeWidth="34" />
        <use href="#mm-land" transform="translate(9 11)" fill="#8f2a48" stroke="#8f2a48" strokeWidth="9" />
        <use href="#mm-land" fill={SALT} stroke={INK} strokeWidth="9" />
        <use href="#mm-land" fill={SALT} />
      </g>
      {ISLETS.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="4.5" fill={SALT} stroke={INK} strokeWidth="3" />)}

      <g className="mm-of-music"><g className="mm-tall"><Hum at={HUM.tall} /></g><g className="mm-wide"><Hum at={HUM.wide} /></g></g>
      {worlds.map(([w, ids]) => (
        <g key={w} className={`mm-of-${w}`}>
          {(["tall", "wide"] as const).map((l) => (
            <g key={l} className={`mm-${l}`} fill="none" strokeLinecap="round">
              {Object.entries(THREADS).filter(([id]) => ids.includes(id)).map(([id, t]) => <g key={id}><path d={t[l]} stroke={INK} strokeWidth="11" /><path d={t[l]} stroke={PEACH} strokeWidth="4.5" strokeDasharray="1 11" /></g>)}
            </g>
          ))}
          {Object.entries(DOTS).filter(([id]) => ids.includes(id)).map(([id, [x, y]]) => <circle key={id} cx={x} cy={y} r="11" fill={RED} stroke={INK} strokeWidth="6" />)}
        </g>
      ))}
    </svg>
  );
}
