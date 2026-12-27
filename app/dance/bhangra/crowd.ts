// The clock of a dance on a field: it reads the claps, the beats and the new dancers, and calls the stage for every picture. Bhangra and Bihu share it.
import { useEffect, useLayoutEffect, useRef } from "react";
import type { Cue } from "@/lib/dance/rhythm";
import type { StageProps } from "../game/types";
import { clamp } from "./puppet";

export type Now = {
  now: number; dt: number;
  /** The visitor wants little movement: poses and light change, nothing jumps. */
  still: boolean;
  /** The last beat: its number, its step, and how much of it is over, from 0 to 1. */
  n: number; step: number; gap: number; t: number;
  /** How big the movements are, from 0 to 1, and how far the arms are up for the big finish. */
  amp: number; cheer: number; lively: number; light: number;
  /** Milliseconds since the visitor clapped, and since the very last beat (-1: not yet). */
  mine: number; claps: number; held: number;
  /** Dancers who are here, and how far each of them has run in, from 0 to 1. */
  count: number; came: (i: number) => number;
  /** The way from one value to another in this picture. `rate` 5 is slow, 20 is quick. */
  toward: (rate: number) => number;
};
export type Scene = { cue?: (c: Cue, s: Now) => void; frame: (s: Now) => void };
/** How long a new dancer runs in, in ms. */
const RUN = 800;

/** `build` is called once, and gets the newest layout from `layout()`. */
export function useCrowd<L>(svg: React.RefObject<SVGSVGElement | null>, cues: StageProps["cues"], start: number, l: L, build: (root: SVGSVGElement, layout: () => L) => Scene) {
  const latest = useRef(l); useLayoutEffect(() => { latest.current = l; }, [l]);
  useEffect(() => {
    const scene = build(svg.current!, () => latest.current), calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0, seen = 0, heard = 0, last = performance.now(), beatAt = -1e9, popAt = -1e9, holdAt = 0; const came: number[] = [];
    const s: Now = {
      now: last, dt: 0, still: calm.matches, n: 0, step: 0, gap: 640, t: 1, amp: 0, cheer: 0, lively: 0, light: 0, mine: 1e9, claps: 0, held: -1, count: start,
      came: (i) => (s.still || came[i] === undefined ? 1 : clamp((s.now - came[i]) / RUN)), toward: (rate) => 1 - Math.exp(-s.dt * rate),
    };
    function frame(now: number) {
      id = requestAnimationFrame(frame);
      s.dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); s.now = last = now; s.still = calm.matches; s.lively = cues.lively;
      for (; heard < cues.beats.length && cues.beats[heard].at <= now; heard++) {
        const b = cues.beats[heard]; beatAt = b.at; s.n = b.n; s.gap = b.gap; s.step = b.step; s.light = Math.min(1, s.light + 0.2);
        if (!b.last) holdAt = 0;
      }
      for (; seen < cues.all.length; seen++) {
        const c = cues.all[seen];
        if (c.is === "clear") { came.length = 0; s.count = start; s.claps = 0; holdAt = 0; popAt = -1e9; }
        if (c.is === "join") came[s.count++] = c.at;
        if (c.is === "hold") { holdAt = c.at; s.light = 1; }
        if (c.is === "clap") { popAt = c.at; s.claps++; s.light = 1; }
        scene.cue?.(c, s);
      }
      s.t = clamp((now - beatAt) / s.gap); s.mine = now - popAt; s.held = holdAt && now >= holdAt ? now - holdAt : -1;
      s.amp += ((now - beatAt > 3000 ? 0 : 0.5 + 0.5 * s.lively) - s.amp) * s.toward(3); s.cheer += ((cues.cheer ? 1 : 0) - s.cheer) * s.toward(5);
      s.light += (0.1 + s.lively * 0.5 - s.light) * s.toward(4);
      scene.frame(s);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [svg, cues, start, build]);
}

type Bit = { x: number; y: number; vx: number; vy: number; born: number; turn: number };
/** Small things that fly up from a clap: chaff, or petals. */
export function flying(nodes: SVGElement[], many: number, long = 1100) {
  const bits: (Bit | null)[] = nodes.map(() => null); let next = 0;
  return {
    toss(at: number, x: number, y: number, w: number, h: number) {
      for (let i = 0; i < many; i++) bits[next++ % bits.length] = { x: x + (i - many / 2) * 5, y, vx: (i - (many - 1) / 2) * Math.min(38, w * 0.05) + (Math.random() - 0.5) * 60, vy: -Math.min(h * 0.95, y * 1.1) * (0.6 + Math.random() * 0.6), born: at, turn: Math.random() * 360 };
    },
    frame(now: number, h: number, size: number) {
      bits.forEach((p, i) => {
        if (!p) return;
        const t = (now - p.born) / 1000, el = nodes[i];
        if (t * 1000 > long) { bits[i] = null; el.setAttribute("opacity", "0"); return; }
        el.setAttribute("opacity", String(Math.round(clamp((long / 1000 - t) * 3) * 100) / 100));
        el.setAttribute("transform", `translate(${(p.x + p.vx * t).toFixed(1)} ${(p.y + p.vy * t + h * 0.8 * t * t).toFixed(1)}) rotate(${(p.turn + t * 420).toFixed(0)}) scale(${size})`);
      });
    },
  };
}
/** The size of the drawn picture on the page. The first one is only for the server. */
export const FIRST = { w: 1440, h: 640 };
