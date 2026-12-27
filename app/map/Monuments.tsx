// The drawings, each 240 by 200 with its feet at y 192. `lit` is for a finished place only.
import type { ReactNode } from "react";
import { PERFORMERS } from "./Performers";

const INK = "#34102f", SALT = "#fff3dc", LAMP = "#ffc83d", PEACH = "#ffd9a0", STONE = "#f2b28a", SHADE = "#d98560";
const arch = (x: number, y: number, w: number, h: number) => `M${x - w / 2} ${y}v${-h * 0.55}q0 ${-h * 0.27} ${w / 2} ${-h * 0.45}q${w / 2} ${h * 0.18} ${w / 2} ${h * 0.45}v${h * 0.55}z`;
/** A wall with rounded teeth. */
function teeth(a: number, b: number, y: number, bottom: number, n: number) {
  const w = (b - a) / n;
  return `M${a} ${bottom}V${y}${`h${w * 0.2}v-4q${w * 0.3}-8 ${w * 0.6} 0v4h${w * 0.2}`.repeat(n)}V${bottom}z`;
}

function Golconda({ lit }: { lit: boolean }) {
  return (
    <>
      <path d="M60 192Q96 128 126 112Q144 66 168 54H206Q230 74 244 112Q262 158 292 192z" fill="#6b1d3f" />
      <path d={teeth(164, 210, 38, 56, 4)} fill="#8f2a48" /><path d={teeth(174, 200, 20, 36, 3)} fill="#b8415a" /><path d="M187 16V5l13 5-13 5" fill="#e5432d" strokeWidth="3" />
      <path d={arch(187, 56, 13, 15)} fill={lit ? LAMP : INK} strokeWidth="3" />
      <path d={teeth(138, 234, 88, 108, 7)} fill="#a33550" /><path d={teeth(120, 262, 134, 160, 10)} fill="#b8415a" />
      <path d="M44 88Q34 40 80 22Q126 40 116 88z" fill={STONE} /><path className="mm-flat" d="M84 28Q121 44 113 86H94Q104 52 84 28z" fill={SHADE} />
      <path d="M80 22V11" /><circle cx="80" cy="8" r="4.5" fill={SALT} strokeWidth="3.5" />
      <path d={teeth(22, 138, 100, 192, 8)} fill="#2a7f86" /><path d="M36 84h88v12H36z" fill={SALT} />
      <path d="M8 192V92q14-20 28 0v100z" fill="#3a99a0" /><path d="M124 192V92q14-20 28 0v100z" fill="#1d5f69" /><path d="M8 106h28M124 106h28" stroke={SALT} strokeWidth="5" className="mm-line" />
      <path d={arch(80, 192, 70, 86)} fill={SALT} /><path d={arch(80, 192, 50, 70)} fill={lit ? LAMP : INK} strokeWidth="3" />
    </>
  );
}

function GolGumbaz({ lit }: { lit: boolean }) {
  return (
    <>
      <path d="M62 84Q50 8 120 6Q190 8 178 84z" fill={SALT} /><path className="mm-flat" d="M140 11Q186 24 176 82H150Q164 40 140 11z" fill={PEACH} />
      <path d="M62 82q7-13 14.500 0q7-13 14.500 0q7-13 14.500 0q7-13 14.500 0q7-13 14.500 0q7-13 14.500 0q7-13 14.500 0q7-13 14.500 0" fill="#b8415a" strokeWidth="3.5" />
      <path d={teeth(44, 196, 88, 192, 11)} fill={STONE} />
      <path d="M44 100h152v12H44z" fill="#8f2a48" strokeWidth="3.5" />
      <path d={arch(76, 186, 28, 56)} fill={SHADE} strokeWidth="3.5" /><path d={arch(164, 186, 28, 56)} fill={SHADE} strokeWidth="3.5" />
      <path d={arch(120, 192, 46, 70)} fill={SALT} strokeWidth="3.5" /><path d={arch(120, 192, 28, 50)} fill={lit ? LAMP : INK} strokeWidth="3" />
      {[30, 210].map((x) => (
        <g key={x}>
          <path d={`M${x - 14} 58Q${x - 20} 34 ${x} 30Q${x + 20} 34 ${x + 14} 58z`} fill={SALT} /><path d={`M${x} 30v-8`} />
          <path d={`M${x - 15} 58H${x + 15}L${x + 19} 192H${x - 19}z`} fill={STONE} /><path className="mm-flat" d={`M${x + 5} 60h8l4 130H${x + 6}z`} fill={SHADE} />
          {[60, 80, 101, 123, 146, 169].map((y, i) => <path key={y} d={`M${x - 19 - i} ${y}h${38 + 2 * i}`} strokeWidth="6" />)}
          {[70, 91, 112, 135, 158, 181].map((y) => <path key={y} d={`M${x - 6} ${y + 3}v-5M${x + 4} ${y + 3}v-5`} strokeWidth="4" />)}
        </g>
      ))}
    </>
  );
}

function Konark({ lit }: { lit: boolean }) {
  const spokes = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <>
      {/* the stepped hall: a cap, then three stacks of eaves, each wider */}
      <path d="M56 192V100H224V192z" fill="#8f2a48" /><path d="M40 164H238V192H40z" fill="#6b1d3f" />
      <path d="M42 102L56 90H224L238 102z" fill="#b8415a" /><path d="M54 90L66 79H214L226 90z" fill="#8f2a48" /><path d="M66 79L78 68H202L214 79z" fill="#b8415a" />
      <path d="M86 68V60H194V68z" fill="#6b1d3f" /><path d="M78 60L90 50H190L202 60z" fill="#b8415a" /><path d="M90 50L101 40H179L190 50z" fill="#8f2a48" />
      <path d="M112 40V32H168V40z" fill="#6b1d3f" /><path d="M106 32Q110 20 140 18Q170 20 174 32z" fill="#b8415a" /><path d="M122 18Q124 8 140 6Q156 8 158 18z" fill={PEACH} />
      <path d={arch(194, 164, 26, 46)} fill={lit ? LAMP : INK} stroke={PEACH} strokeWidth="4" />
      {/* the wheel, eight broad spokes and eight thin ones */}
      <circle cx="84" cy="130" r="62" fill={STONE} strokeWidth="6" /><circle cx="84" cy="130" r="45" fill="#6b1d3f" />
      {spokes.map((r) => <path key={r} transform={`rotate(${r + 22.5} 84 130)`} d="M84 118V87" stroke={PEACH} strokeWidth="3" className="mm-line" />)}
      {spokes.map((r) => <path key={r} transform={`rotate(${r} 84 130)`} d="M80 122L78 104 84 97 90 104 88 122zM81 99L78 85H90L87 99z" fill={SALT} strokeWidth="2.5" />)}
      <circle cx="84" cy="130" r="13" fill={SALT} /><circle cx="84" cy="130" r="4" fill={INK} strokeWidth="0" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} transform={`rotate(${i * 22.5 + 11.25} 84 130)`} cx="84" cy="76.500" r="2.600" fill={INK} stroke="none" />)}
    </>
  );
}

function Daulatabad({ lit }: { lit: boolean }) {
  return (
    <>
      {/* the steep rock, cut sheer near its foot, with walls round it and an open pavilion on top */}
      <path d="M22 160Q50 140 62 112L70 74Q92 46 122 42Q156 44 172 72L182 112Q196 142 222 160V192H22z" fill="#6b1d3f" />
      <path className="mm-flat" d="M126 46Q154 48 168 74L178 114Q190 142 214 160H140Q152 96 126 46z" fill="#4b1a43" />
      <path d="M70 80l10 34M96 62l5 40M150 66l6 40M130 72l2 26" stroke={SHADE} strokeWidth="3.5" className="mm-line" />
      <path d={teeth(78, 166, 48, 64, 7)} fill="#b8415a" />
      <path d="M94 46V20H150V46z" fill={STONE} /><path d="M88 20h68l-8-9H96z" fill={SALT} />{[105, 122, 139].map((x) => <path key={x} d={arch(x, 45, 12, 19)} fill={INK} strokeWidth="2.5" />)}
      <path d="M122 11V-2l12 4-12 5" fill="#e5432d" strokeWidth="3" />
      <path d={teeth(50, 194, 104, 124, 10)} fill="#8f2a48" />
      <path d={teeth(8, 236, 140, 192, 14)} fill="#a33550" />
      {[20, 224].map((x) => <path key={x} d={`M${x - 16} 192V138q16-18 32 0v54z`} fill="#b8415a" />)}
      {/* the way into the dark passage */}
      <path d="M84 192V142Q88 114 122 112Q156 114 160 142V192z" fill={STONE} />
      <path d="M97 192V148Q100 127 122 125Q144 127 147 148V192z" fill={lit ? LAMP : INK} strokeWidth="3.5" />
      <path d="M103 182h38M108 172h28" stroke={lit ? SHADE : "#8f2a48"} strokeWidth="4" className="mm-line" />
    </>
  );
}

/** The street front: five storeys of little bay windows, each narrower than the one below. */
function HawaMahal({ lit }: { lit: boolean }) {
  const PINK = "#e8806a", pane = lit ? LAMP : INK;
  const bay = (x: number, y: number, w: number, h: number) => (
    <g key={`${x} ${y}`} strokeWidth="2.8">
      <path d={`M${x - w / 2} ${y}v${-h * 0.62}q${w / 2} ${-h * 0.6} ${w} 0v${h * 0.62}z`} fill={STONE} /><path d={`M${x} ${y - h * 0.92}v-5`} />
      <path className="mm-line" d={`M${x - w * 0.24} ${y - h * 0.14}v${-h * 0.36}M${x} ${y - h * 0.14}v${-h * 0.44}M${x + w * 0.24} ${y - h * 0.14}v${-h * 0.36}`} stroke={pane} strokeWidth="4" />
    </g>
  );
  const row = (y: number, n: number, h: number) => Array.from({ length: n }, (_, i) => bay(120 + (i - (n - 1) / 2) * 27, y, 24, h));
  return (
    <>
      <path d="M8 192V146H22V112H48V80H76V48H98V18Q120-2 142 18V48H164V80H192V112H218V146H232V192z" fill={PINK} />
      <path d="M22 146H218M48 112H192M76 80H164M98 48H142" stroke={SALT} strokeWidth="5" className="mm-line" />
      {row(46, 1, 28)}{row(78, 3, 25)}{row(110, 5, 25)}{row(144, 7, 26)}
      <path d={arch(120, 192, 34, 40)} fill={SALT} strokeWidth="3" /><path d={arch(120, 192, 22, 30)} fill={pane} strokeWidth="2.5" />
      {[34, 66, 174, 206].map((x) => <path key={x} d={arch(x, 192, 20, 34)} fill={SHADE} strokeWidth="3" />)}
    </>
  );
}

/** The open stone hall on its carved platform, with pillars made of separate columns. */
function Hampi({ lit }: { lit: boolean }) {
  return (
    <>
      <path d="M84 50V34Q86 10 120 8Q154 10 156 34V50z" fill="#b8415a" /><path d="M96 34h48" stroke={SALT} strokeWidth="4" className="mm-line" /><path d="M120 8V-2" />
      <path d="M34 62V46H52V62M188 62V46H206V62" fill="#b8415a" />
      <path d="M26 74V50H214V74z" fill="#8f2a48" />
      <path d="M34 92H206V152H34z" fill={lit ? LAMP : INK} />
      {[50, 97, 143, 190].map((x) => (
        <g key={x} strokeWidth="3">
          {[[-13, 5], [-4.5, 7], [6, 9]].map(([at, w]) => <path key={at} d={`M${x + at} 98h${w}v46h${-w}z`} fill={STONE} />)}
          <path d={`M${x - 18} 90h36v10h-36zM${x - 18} 142h36v11h-36z`} fill={SALT} />
        </g>
      ))}
      <path d="M4 88Q18 84 26 70H214Q222 84 236 88L230 96H10z" fill={STONE} />
      <path d="M22 152H218V166H22z" fill={SHADE} /><path d="M12 166H228V192H12z" fill="#a33550" />
      <path d="M26 179h14M54 179h14M172 179h14M200 179h14" stroke={PEACH} strokeWidth="5" className="mm-line" />
      <path d="M92 192V182H98V172H104V160H136V172H142V182H148V192z" fill={SALT} strokeWidth="3.5" /><path d="M98 182h44M104 172h32" strokeWidth="3" className="mm-line" />
    </>
  );
}

/** The white tomb with its four towers, all standing straight. */
function TajMahal({ lit }: { lit: boolean }) {
  const pane = lit ? LAMP : INK, onion = (x: number, y: number, r: number, h: number) => `M${x - r * 0.7} ${y}C${x - r * 1.4} ${y - h * 0.35} ${x - r * 0.9} ${y - h * 0.7} ${x} ${y - h}C${x + r * 0.9} ${y - h * 0.7} ${x + r * 1.4} ${y - h * 0.35} ${x + r * 0.7} ${y}z`;
  const tower = (x: number, y: number, top: number) => (
    <g key={x} strokeWidth="3.500">
      <path d={`M${x - 7} ${y}L${x - 5} ${top}H${x + 5}L${x + 7} ${y}z`} fill={SALT} /><path d={onion(x, top - 1, 8, 15)} fill={SALT} />
      {[0, 0.34, 0.68].map((f) => <path key={f} d={`M${x - 9} ${top + (y - top) * f}h18`} strokeWidth="5" />)}
    </g>
  );
  return (
    <>
      {tower(42, 172, 82)}{tower(198, 172, 82)}
      <path d="M98 84V68H142V84z" fill={SALT} /><path d="M100 68C70 50 84 22 120 6C156 22 170 50 140 68z" fill={SALT} /><path className="mm-flat" d="M130 13C154 28 162 50 140 66H128Q146 44 130 13z" fill={PEACH} /><path d="M120 6V-3" />
      {[76, 164].map((x) => <g key={x} strokeWidth="3.500"><path d={`M${x - 9} 92V80h18v12z`} fill={SALT} /><path d={onion(x, 80, 12, 20)} fill={SALT} /></g>)}
      <path d="M56 174V90H184V174z" fill={SALT} />
      {[72, 168].flatMap((x) => [130, 168].map((y) => <path key={`${x} ${y}`} d={arch(x, y, 17, 28)} fill={STONE} strokeWidth="3" />))}
      <path d="M92 174V78H148V174z" fill={SALT} /><path d={arch(120, 174, 40, 80)} fill={STONE} strokeWidth="3.500" /><path d={arch(120, 174, 21, 46)} fill={pane} strokeWidth="3" />
      <path d="M6 192V173H234V192z" fill={SALT} /><path d="M30 183h26M74 183h26M140 183h26M184 183h26" stroke={SHADE} strokeWidth="5" className="mm-line" />
      {tower(18, 176, 66)}{tower(222, 176, 66)}
    </>
  );
}

const ART: Record<string, (p: { lit: boolean }) => ReactNode> = { "hawa-mahal": HawaMahal, daulatabad: Daulatabad, golconda: Golconda, "gol-gumbaz": GolGumbaz, konark: Konark, hampi: Hampi, "taj-mahal": TajMahal, ...PERFORMERS };
/** Only the drawing, for a picture that has its own <svg>. */
export function Art({ id, lit }: { id: string; lit: boolean }) {
  const Drawn = ART[id];
  return <g stroke={INK} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">{Drawn && <Drawn lit={lit} />}</g>;
}
export default function Monument({ id, lit }: { id: string; lit: boolean }) {
  return <svg className="mm-art" viewBox="-4 -4 248 202" aria-hidden="true" focusable="false"><Art id={id} lit={lit} /></svg>;
}
