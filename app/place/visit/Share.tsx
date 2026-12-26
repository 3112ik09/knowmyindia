"use client";
// After the stamp: makes a picture to send to friends, with our own drawing, the place, a dare and the link. The browser draws it, nothing is uploaded.
import { useEffect, useRef, useState } from "react";
import type { Guide } from "@/lib/guides";
import { shareLink } from "@/lib/links";
import Figure from "../../guide/Figure";
import Monument from "../../map/Monuments";

const INK = "#34102f", SALT = "#fff3dc";
const W = 1080, H = 1350, EDGE = 48, ROOM = W - EDGE * 2 - 88;
/** What the style sheets do to the drawing. An SVG inside a picture cannot see them, so each part carries its own. */
const LOOKS = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "visibility", "overflow", "transform", "transform-origin", "transform-box"];

async function load(src: string) { const i = new Image(); i.src = src; await i.decode(); return i; }
function still(svg: SVGSVGElement) {
  const copy = svg.cloneNode(true) as SVGSVGElement, from = svg.querySelectorAll("*");
  copy.querySelectorAll<SVGElement>("*").forEach((el, i) => { const s = getComputedStyle(from[i]); for (const k of LOOKS) el.style.setProperty(k, s.getPropertyValue(k)); });
  return load(`data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
}

async function draw(svg: SVGSVGElement, where: string, dare: string, link: string): Promise<File> {
  const look = getComputedStyle(svg), color = (name: string) => look.getPropertyValue(name).trim(), family = getComputedStyle(document.body).fontFamily;
  const font = (px: number) => `800 ${px}px ${family}`;
  await document.fonts.load(font(60), where + dare + link);
  const art = await still(svg), border = await load(color("--border").replace(/^url\(["']?|["']?\)$/g, ""));
  const canvas = document.createElement("canvas"), c = canvas.getContext("2d")!;
  canvas.width = W; canvas.height = H;
  c.textAlign = "center"; c.textBaseline = "alphabetic";
  /** One size for these lines: `size`, or smaller until the longest one fits. */
  const fit = (lines: string[], size: number) => { c.font = font(size); return Math.floor(size * Math.min(1, ROOM / Math.max(...lines.map((l) => c.measureText(l).width)))); };
  /** Lines from `y` down. Returns the height. Indian letters reach far above and below the line. */
  const write = (lines: string[], y: number, px: number, ink: string) => {
    c.font = font(px); c.fillStyle = ink; lines.forEach((l, i) => c.fillText(l, W / 2, y + px * (0.95 + i * 1.28)));
    return px * 1.28 * lines.length;
  };
  const [name, ...city] = where.split(", "), dares = (dare.match(/[^.।?]+[.।?]/g) ?? [dare]).map((x) => x.trim()), address = link.replace("https://", "").split("/").map((x, i) => (i ? `/${x}` : x));

  // The dare and the link are on paper at the foot. The drawing gets the room that is left, and stands on the paper's edge.
  const big = fit(dares, 80), small = fit(address, 46), paper = Math.round(H - EDGE - (40 + (big * 2 + small * 2) * 1.28 + 24 + 34));
  c.fillStyle = color("--ground"); c.fillRect(0, 0, W, H);
  c.fillStyle = color("--wave"); c.fillRect(0, paper - 48, W, 48);
  c.fillStyle = SALT; c.fillRect(0, paper, W, H); c.fillStyle = INK; c.fillRect(0, paper - 8, W, 8);
  write(address, paper + 40 + write(dares, paper + 40, big, INK) + 24, small, color("--deep"));
  let y = EDGE + 38;
  y += write([name], y, fit([name], 112), SALT);
  if (city.length) y += write([city.join(", ")], y, 58, color("--accent")) + 8;
  const box = svg.viewBox.baseVal, k = Math.min((W - EDGE * 2 - 30) / box.width, (paper - y - 20) / box.height);
  c.drawImage(art, (W - box.width * k) / 2, paper - 4 - box.height * k, box.width * k, box.height * k);

  // The guide's border: corners as they are, sides repeated.
  const side = (len: number) => Math.round((len - EDGE * 2) / EDGE), nx = side(W), ny = side(H), sx = (W - EDGE * 2) / nx, sy = (H - EDGE * 2) / ny;
  const tile = (u: number, v: number, x: number, at: number, w: number, h: number) => c.drawImage(border, u * 24, v * 24, 24, 24, x, at, w, h);
  for (let i = 0; i < nx; i++) { tile(1, 0, EDGE + i * sx, 0, sx, EDGE); tile(1, 2, EDGE + i * sx, H - EDGE, sx, EDGE); }
  for (let i = 0; i < ny; i++) { tile(0, 1, 0, EDGE + i * sy, EDGE, sy); tile(2, 1, W - EDGE, EDGE + i * sy, EDGE, sy); }
  for (const u of [0, 2]) for (const v of [0, 2]) tile(u, v, u ? W - EDGE : 0, v ? H - EDGE : 0, EDGE, EDGE);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (!blob) throw new Error("no picture");
  return new File([blob], "know-my-india.png", { type: "image/png" });
}

type Words = { share: string; solved: string; saved: string; copied: string };
export default function Share({ place, guide, where, words }: { place: string; guide: Guide; where: string; words: Words }) {
  const svg = useRef<SVGSVGElement>(null), picture = useRef<Promise<File | null>>(undefined), busy = useRef(false);
  const [told, setTold] = useState(""), note = useRef<HTMLParagraphElement>(null);
  const link = shareLink(guide.tag, place), wide = place === "golconda" ? 378 : 350; // Golconda's hill runs out to the right
  const make = () => draw(svg.current!, where, words.solved, link).catch(() => null);
  // Made before the tap, because a browser opens its share sheet only right after one.
  useEffect(() => { picture.current = make(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (told) note.current?.scrollIntoView({ block: "nearest" }); }, [told]); // on a short phone it is below the screen

  async function share() {
    if (busy.current) return;
    busy.current = true; setTold("");
    try {
      const file = await (picture.current ??= make()), text = `${words.solved} ${link}`;
      if (!file) picture.current = undefined; // try again at the next tap
      const data: ShareData = file ? { files: [file], text } : { text };
      if (navigator.canShare?.(data)) {
        try { return await navigator.share(data); } catch (e) { if ((e as Error).name === "AbortError") return; } // they closed the sheet
      }
      const copied = await (async () => navigator.clipboard.writeText(link))().then(() => true, () => false); // on plain http there is no clipboard at all
      if (file) {
        const a = document.createElement("a"), url = URL.createObjectURL(file);
        a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10_000);
      }
      setTold([file && words.saved, copied ? words.copied : link].filter(Boolean).join(" "));
    } finally { busy.current = false; }
  }
  return (
    <>
      <button className="share" onClick={() => void share()}>{words.share}</button>
      <p ref={note} className="told" role="status">{told}</p>
      {/* Drawn on the page but not seen, so the styles above can be read from it. */}
      <div className="sketch" aria-hidden="true">
        <svg ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${wide} 214`} width={wide * 4} height="856">
          <svg x="76" y="0" width="250" height="203.6" viewBox="-4 -4 248 202"><Monument id={place} lit /></svg>
          <g transform="translate(48 206) scale(1.18)"><Figure who={guide.theme} /></g>
        </svg>
      </div>
    </>
  );
}
