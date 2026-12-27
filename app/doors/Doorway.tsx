// One painted doorway: a wall, a cusped arch with a wooden door in two leaves, and a world to be seen between them.
// `tall` stands beside the others on a wide screen. `wide` is one floor of a house on a phone.
import type { ReactNode } from "react";
import type { World } from "@/lib/worlds";
import { Art } from "../map/Monuments";
import { Dancer, Pot, ROSE_DRESS } from "../map/Performers";

const INK = "#34102f", SALT = "#fff3dc", LAMP = "#ffc83d", PEACH = "#ffd9a0", SEA = "#7fe8d6";
type Paint = { wall: string; print: string; field: string; band: string; wood: string; panel: string; motif: string; inside: string };
const PAINT: Record<World, Paint> = {
  monuments: { wall: "#e5432d", print: "#cb3521", field: "#8f2a48", band: SALT, wood: "#2a7f86", panel: "#1d5f69", motif: "#e5432d", inside: "#f2925a" },
  dances: { wall: "#3a429a", print: "#2f3685", field: "#c23a6b", band: PEACH, wood: "#8f2a48", panel: "#6b1d3f", motif: "#c23a6b", inside: "#20255c" },
  music: { wall: "#1c8a8d", print: "#15777b", field: "#d98a2b", band: SALT, wood: "#a9482a", panel: "#863620", motif: "#1c8a8d", inside: "#0d565e" },
};
type Size = { w: number; h: number; half: number; spring: number; rise: number; floor: number; foils: number };
const SIZE = { tall: { w: 280, h: 800, half: 86, spring: 396, rise: 148, floor: 726, foils: 5 }, wide: { w: 360, h: 175, half: 98, spring: 76, rise: 58, floor: 142, foils: 4 } } satisfies Record<string, Size>;

/** The arch, made of small round curves that meet in points, as in many old Indian doorways. */
function cusps(cx: number, { half, spring, rise, floor, foils }: Pick<Size, "half" | "spring" | "rise" | "floor" | "foils">) {
  const at = (i: number) => { const a = (Math.PI / 2) * (i / foils); return [half * Math.cos(a), spring - rise * Math.sin(a) * (i === foils ? 1.1 : 1)]; };
  const left = Array.from({ length: foils + 1 }, (_, i) => at(i)), arc = (from: number[], to: number[], side: number) => { const r = Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.58; return `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + side * to[0]).toFixed(1)} ${to[1].toFixed(1)}`; };
  return `M${cx - half} ${floor}V${spring}${left.slice(1).map((p, i) => arc(left[i], p, -1)).join("")}${left.slice(0, -1).reverse().map((p, i) => arc(left[foils - i], p, 1)).join("")}V${floor}z`;
}
const Flower = ({ x, y, k = 1, fill, heart = LAMP }: { x: number; y: number; k?: number; fill: string; heart?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} strokeWidth="2">{[0, 60, 120, 180, 240, 300].map((r) => <path key={r} transform={`rotate(${r})`} d="M0-3Q-6-9 0-15Q6-9 0-3z" fill={fill} />)}<circle r="3.500" fill={heart} /></g>
);
/** Mango leaves and marigolds on a string over the door. */
function Garland({ cx, y, half, n }: { cx: number; y: number; half: number; n: number }) {
  const step = (2 * half) / n;
  return <g strokeWidth="2"><path d={`M${cx - half} ${y}H${cx + half}`} strokeWidth="3" />{Array.from({ length: n }, (_, i) => cx - half + step * (i + 0.5)).map((x, i) => (i % 2 ? <circle key={x} cx={x} cy={y + 5} r={step * 0.42} fill={LAMP} /> : <path key={x} d={`M${x} ${y}q${-step * 0.55} ${step} 0 ${step * 2}q${step * 0.55} ${-step} 0 ${-step * 2}z`} fill="#6f9a3a" />))}</g>;
}
function Niche({ x, world, c }: { x: number; world: World; c: Paint }) {
  return (
    <g strokeWidth="3">
      <path d={cusps(x, { half: 23, spring: 72, rise: 28, floor: 124, foils: 3 })} fill={c.field} /><path d={`M${x - 28} 124h56v8h-56z`} fill={c.band} />
      {world === "dances" ? <g transform={`translate(${x} 124) scale(.62)`}><Pot /></g> : world === "music" ? <><path d={`M${x - 13} 98q-3 20 5 26h16q8-6 5-26z`} fill={PEACH} /><ellipse cx={x} cy="98" rx="14" ry="5" fill={SALT} /><ellipse cx={x} cy="98" rx="6" ry="2" fill={INK} strokeWidth="1" /></>
        : <><path d={`M${x} 108v-26M${x} 104q-13-3-13-14M${x} 104q13-3 13-14`} fill="none" stroke="#6f9a3a" strokeWidth="3.500" /><Flower x={x} y={76} k={0.62} fill={SALT} /><Flower x={x - 13} y={88} k={0.45} fill={PEACH} /><Flower x={x + 13} y={88} k={0.45} fill={PEACH} /><path d={`M${x - 8} 106h16q5 10-2 18h-12q-7-8-2-18z`} fill={SEA} /></>}
    </g>
  );
}

function View({ world, tall, cx, floor }: { world: World; tall: boolean; cx: number; floor: number }) {
  const k = tall ? 1 : 0.62, sun = tall ? 78 : 47, up = tall ? 200 : 58;
  const stand = (scale: number, x: number, y: number, art: ReactNode) => <g transform={`translate(${x} ${y}) scale(${scale})`}>{art}</g>;
  if (world === "monuments") return (
    <>
      <path d={Array.from({ length: 12 }, (_, i) => { const a = (Math.PI * (i + 0.2)) / 12, b = (Math.PI * (i + 0.7)) / 12, p = (t: number) => `${(cx - 700 * Math.cos(t)).toFixed(0)} ${(floor - up - 700 * Math.sin(t)).toFixed(0)}`; return `M${cx} ${floor - up}L${p(a)} ${p(b)}z`; }).join("")} fill="#ee7d45" stroke="none" />
      <circle cx={cx} cy={floor - up - 20 * k} r={sun} fill={PEACH} strokeWidth="3" />
      {tall && <><path d={`M${cx - 200} ${floor}V${floor - 146}H${cx + 200}V${floor}z`} fill="#6f9a3a" strokeWidth="3" /><path d={`M${cx - 74} ${floor}L${cx - 22} ${floor - 146}H${cx + 22}L${cx + 74} ${floor}z`} fill={SALT} strokeWidth="3" />{[-1, 1].flatMap((s) => [0, 1, 2].map((i) => <path key={`${s}${i}`} d={`M${cx + s * (92 - i * 21)} ${floor - 10 - i * 46}q-${15 - i * 3}-${28 - i * 4} 0-${66 - i * 13}q${15 - i * 3} ${38 - i * 8} 0 ${66 - i * 13}z`} fill="#3f7040" strokeWidth="3" />))}</>}
      {tall ? stand(0.72, cx - 120 * 0.72, floor - 146 - 192 * 0.72, <Art id="gol-gumbaz" lit={false} />) : stand(0.56, cx - 120 * 0.56, floor + 3 - 192 * 0.56, <Art id="gol-gumbaz" lit={false} />)}
    </>
  );
  if (world === "dances") return (
    <>
      <circle cx={cx} cy={floor - (tall ? 190 : 56)} r={tall ? 104 : 52} fill="#b5601f" stroke="none" /><circle cx={cx} cy={floor - (tall ? 190 : 56)} r={tall ? 78 : 38} fill="#e08a2e" stroke="none" />
      <g fill={PEACH} stroke="none">{(tall ? [[-58, 420], [40, 440], [62, 372], [-30, 368], [8, 408]] : [[-66, 96], [62, 100], [-78, 60], [78, 66]]).map(([x, y]) => <path key={x} transform={`translate(${cx + x} ${floor - y}) scale(${tall ? 0.7 : 0.45})`} d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4z" />)}</g>
      <ellipse cx={cx} cy={floor - 4 * k} rx={tall ? 150 : 110} ry={tall ? 40 : 12} fill="#6b1d3f" strokeWidth="3" />
      <g className="dr-sway">{stand(tall ? 1.72 : 0.79, cx, floor - (tall ? 26 : 4), <Dancer up dress={ROSE_DRESS} />)}</g>
      {[-1, 1].map((s) => <g key={s} transform={`translate(${cx + s * (tall ? 46 : 50)} ${floor - (tall ? 4 : 3)}) scale(${tall ? 0.5 : 0.4})`} strokeWidth="5"><path d="M-34-22Q0-10 40-28Q30 8 2 8T-34-22z" fill="#c2552f" /><path className="mm-flame" d="M20-28Q8-46 26-68Q42-44 20-28z" fill={LAMP} /></g>)}
    </>
  );
  return (
    <>
      <g className="dr-hum" fill="none" stroke={SEA} strokeWidth={tall ? 5 : 4}>{[1, 2, 3, 4, 5].map((i) => <circle key={i} cx={cx} cy={floor - (tall ? 250 : 56)} r={i * 62 * k + 20} />)}</g>
      <path d={`M${cx - 200} ${floor}V${floor - 34 * k}H${cx + 200}V${floor}z`} fill="#8f2a48" strokeWidth="3" /><path d={`M${cx - 200} ${floor - 12 * k}H${cx + 200}`} stroke={PEACH} strokeWidth="3" strokeDasharray="8 7" />
      {tall && <g strokeWidth="3.500"><path d={`M${cx - 66} ${floor - 20}V${floor - 34}H${cx - 54}V${floor - 142}H${cx + 54}V${floor - 34}H${cx + 66}V${floor - 20}z`} fill="#d98a2b" /><path d={`M${cx - 74} ${floor - 142}h148v-16h-148z`} fill={SALT} /><path d={cusps(cx, { half: 32, spring: floor - 84, rise: 32, floor: floor - 34, foils: 3 })} fill="#a9482a" /><Flower x={cx} y={floor - 66} k={1.300} fill={PEACH} /></g>}
      <g className="dr-beat">{stand(tall ? 0.62 : 0.56, cx - 121 * (tall ? 0.62 : 0.56), floor - (tall ? 157 : 6) - 192 * (tall ? 0.62 : 0.56), <Art id="tabla" lit={false} />)}</g>
    </>
  );
}

export default function Doorway({ world, shape }: { world: World; shape: "tall" | "wide" }) {
  const s = SIZE[shape], c = PAINT[world], tall = shape === "tall", cx = s.w / 2, arch = cusps(cx, s), id = `dr-${world}-${shape}`, top = tall ? 168 : 6, frame = s.half + (tall ? 38 : 20), rows = tall ? 4 : 1;
  const inner = frame - (tall ? 20 : 9), doorTop = s.spring - s.rise * 1.1;
  return (
    <svg className={`dr-art dr-${shape}`} viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio={tall ? "xMidYMax meet" : "xMidYMid meet"} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id}><path d={arch} /></clipPath>
        <pattern id={`${id}-p`} width="40" height="40" patternUnits="userSpaceOnUse" x={cx - 20} y={s.floor}>
          <g fill={c.print} stroke="none">{world === "monuments" ? <path d="M20 6l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM0-6l6 6-6 6-6-6zM40-6l6 6-6 6-6-6zM0 34l6 6-6 6-6-6zM40 34l6 6-6 6-6-6z" /> : world === "dances" ? <path d="M20 10a4 4 0 1 0 .1 0M10 20a4 4 0 1 0 .1 0M30 20a4 4 0 1 0 .1 0M20 30a4 4 0 1 0 .1 0M0-4a4 4 0 1 0 .1 0M40-4a4 4 0 1 0 .1 0M0 36a4 4 0 1 0 .1 0M40 36a4 4 0 1 0 .1 0" transform="translate(0 -4)" /> : <path d="M20 38Q4 24 20 4Q36 24 20 38zM0 18Q-12 6 0-12Q12 6 0 18zM40 18Q28 6 40-12Q52 6 40 18zM0 58Q-12 46 0 28Q12 46 0 58zM40 58Q28 46 40 28Q52 46 40 58z" />}</g>
        </pattern>
      </defs>
      <g stroke={INK} strokeWidth={tall ? 4 : 3} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M-900-900H1200V${s.h + 400}H-900z`} fill={c.wall} stroke="none" /><path d={`M-900-900H1200V${s.h + 400}H-900z`} fill={`url(#${id}-p)`} stroke="none" />
        {tall ? (
          <>
            {/* the eave, held by brackets, with rounded teeth on top */}
            <path d={`M${cx - 110} 108${"q0-26 11-32q11 6 11 32".repeat(10)}z`} fill={c.band} /><path d={`M${cx - 122} 106H${cx + 122}V122H${cx - 122}z`} fill={c.field} />
            {[-112, -68, -24, 24, 68, 112].map((x) => <path key={x} d={`M${cx + x - 9} 146h18v12q-9 14-18 0z`} fill={c.band} strokeWidth="3" />)}
            <path d={`M${cx - 118} 122H${cx + 118}L${cx + 146} 148H${cx - 146}z`} fill={c.motif} /><path d={`M${cx - 124} 135H${cx + 124}`} stroke={c.band} strokeWidth="4" strokeDasharray="1 10" />
          </>
        ) : [44, s.w - 44].map((x) => <Niche key={x} x={x === 44 ? 34 : s.w - 34} world={world} c={c} />)}
        <path d={`M${cx - frame} ${s.floor}V${top}H${cx + frame}V${s.floor}z`} fill={c.band} />
        {/* small flowers all along the frame */}
        {tall ? <>{Array.from({ length: 14 }, (_, i) => top + 32 + i * 38).flatMap((y) => [-1, 1].map((d) => <Flower key={`${y}${d}`} x={cx + d * (frame - 10)} y={y} k={0.5} fill={c.motif} />))}{Array.from({ length: 7 }, (_, i) => <Flower key={i} x={cx - 102 + i * 34} y={top + 10} k={0.5} fill={c.motif} />)}</>
          : <path d={`M${cx - frame + 4.500} ${s.floor}V${top + 4.500}H${cx + frame - 4.500}V${s.floor}`} fill="none" stroke={c.motif} strokeWidth="4" strokeDasharray="1 8" />}
        <path d={`M${cx - inner} ${s.floor}V${top + frame - inner}H${cx + inner}V${s.floor}z`} fill={c.field} />
        {tall ? <><Flower x={cx - 66} y={262} k={1.5} fill={PEACH} /><Flower x={cx + 66} y={262} k={1.5} fill={PEACH} /><Garland cx={cx} y={top + 22} half={inner - 3} n={13} /></> : <><Flower x={cx - 88} y={30} k={0.62} fill={PEACH} /><Flower x={cx + 88} y={30} k={0.62} fill={PEACH} /></>}

        <g clipPath={`url(#${id})`}>
          <path className="dr-hole" d={`M${cx - s.half} ${doorTop}H${cx + s.half}V${s.floor}H${cx - s.half}z`} fill={c.inside} stroke="none" />
          <View world={world} tall={tall} cx={cx} floor={s.floor} />
          {[-1, 1].map((d) => (
            <g key={d} transform={d === 1 ? `translate(${2 * cx} 0) scale(-1 1)` : undefined}>
              <g className="dr-leaf" style={{ transformOrigin: `${cx - s.half}px 0` }}>
                <path d={`M${cx - s.half - 4} ${doorTop - 9}H${cx}V${s.floor}H${cx - s.half - 4}z`} fill={c.wood} vectorEffect="non-scaling-stroke" />
                {Array.from({ length: rows }, (_, i) => { const y0 = tall ? 300 : 34, gap = tall ? 12 : 0, hh = (s.floor - y0 - 12) / rows - gap, y = y0 + i * (hh + gap); return <path key={i} d={`M${cx - s.half + 14} ${y}H${cx - 14}V${y + hh}H${cx - s.half + 14}z`} fill={c.panel} vectorEffect="non-scaling-stroke" strokeWidth="2.500" />; })}
                {Array.from({ length: tall ? 9 : 3 }, (_, i) => <circle key={i} cx={cx - 7} cy={(tall ? 290 : 44) + i * (tall ? 52 : 38)} r={tall ? 4 : 3} fill={LAMP} strokeWidth="1.500" />)}
              </g>
            </g>
          ))}
        </g>
        <path d={arch} fill="none" strokeWidth={tall ? 11 : 7} /><path d={arch} fill="none" stroke={c.band} strokeWidth={tall ? 4 : 2.500} />
        {/* the step, and at its foot the street */}
        {tall ? <><path d={`M${cx - 150} ${s.floor}H${cx + 150}V${s.floor + 26}H${cx - 150}z`} fill={PEACH} /><path d={`M-900 ${s.floor + 26}H1200V${s.h + 400}H-900z`} fill={c.field} /></> : <path d={`M-900 ${s.floor}H1200V${s.h + 400}H-900z`} fill={c.field} />}
        {!tall && <path d="M-900 150H1200" stroke={c.band} strokeWidth="3" strokeDasharray="1 9" />}
      </g>
    </svg>
  );
}
