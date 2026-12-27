// Dances and instruments, drawn like the monuments: 240 by 200, with their feet at y 192.
import type { ReactNode } from "react";
import { Ghoomar } from "./performers/ghoomar";
import { Cheraw } from "./performers/cheraw";
import { DolluKunitha } from "./performers/dollu-kunitha";
import { Santoor } from "./performers/santoor";
import { JalTarang } from "./performers/jal-tarang";
import { Shehnai } from "./performers/shehnai";

const INK = "#34102f", SALT = "#fff3dc", LAMP = "#ffc83d", PEACH = "#ffd9a0", CLAY = "#c2552f", GOLD = "#f0b03f", RED = "#e5432d", ROSE = "#c23a6b", SEA = "#2f9aa0", LEAF = "#5f8f3a", WOOD = "#8f3f2a";

/** An arm or a leg: drawn twice, so the ink never crosses a joint. */
const Limb = ({ d, w = 7, fill }: { d: string; w?: number; fill: string }) => <g fill="none"><path d={d} strokeWidth={w + 7} /><path d={d} stroke={fill} strokeWidth={w} /></g>;

type Dress = { skin: string; skirt: string; hem: string; top: string; veil?: string };
/** A garba dancer who looks to the right, about 112 tall with the feet at 0 0. The hands are empty and clap. `up`: they clap above the head. */
export function Dancer({ dress: c, up, man, ticks = true }: { dress: Dress; up?: boolean; man?: boolean; /** The little lines of a clap. */ ticks?: boolean }) {
  const hands = up ? <>
    <Limb d="M-8-78L-19-102L-3-125" fill={c.skin} w={5.500} /><Limb d="M8-78L19-102L4-125" fill={c.skin} w={5.500} />
    <path d="M-5-120Q-8-131 0-137Q8-131 6-120Q0-117-5-120z" fill={c.skin} strokeWidth="2.500" /><path d="M0-136V-120" strokeWidth="2" />
    {ticks && <path className="pf-clap" d="M-13-140l-6-7M0-146v-9M13-140l6-7" stroke={LAMP} strokeWidth="4" />}
  </> : <>
    <Limb d="M-5-78L10-64L29-77" fill={c.skin} w={5.500} /><Limb d="M8-79L19-72L31-82" fill={c.skin} w={5.500} />
    <path d="M27-78Q28-92 35-95Q41-90 38-78Q32-73 27-78z" fill={c.skin} strokeWidth="2.500" />
    {ticks && <path className="pf-clap" d="M44-101l5-5M48-90h7M34-104v-7" stroke={LAMP} strokeWidth="4" />}
  </>;
  return man ? (
    <g strokeWidth="3.500">
      <Limb d="M-8-40L-11-4H-4" fill={SALT} /><Limb d="M8-40L13-4H20" fill={SALT} />
      {/* a short, wide, gathered coat */}
      <path d="M-10-84H10L12-58Q26-48 33-32Q0-20-33-32Q-26-48-12-58z" fill={c.top} /><path d="M-31-36Q0-25 31-36" fill="none" stroke={c.hem} strokeWidth="5" />
      <path d="M-13-60Q0-55 13-60" fill="none" stroke={c.skirt} strokeWidth="6" /><path d="M0-84V-62" stroke={c.hem} strokeWidth="3.500" />
      <circle cy="-97" r="12" fill={c.skin} /><path d="M-14-99Q-16-116 1-117Q17-115 14-100Q0-108-14-99z" fill={c.skirt} /><path d="M-13-106Q0-114 13-107M-14-101L-23-86L-15-90" fill={c.skirt} strokeWidth="2.500" />
      <circle cx="6" cy="-96" r="1.700" fill={INK} stroke="none" /><path d="M2-90q4 3 7 0" fill="none" strokeWidth="2" />
      {hands}
    </g>
  ) : (
    <g strokeWidth="3.500">
      <path d="M-9 0h8M4 0h8" stroke={c.skin} strokeWidth="6" />
      <path d="M-3-111Q-25-104-22-74Q-22-60-30-46L-8-54L4-84z" fill={c.veil ?? c.hem} />
      <path d="M-11-60H11Q20-36 41-10Q22 1 0 1T-41-10Q-20-36-11-60z" fill={c.skirt} /><path d="M-35-17Q0 0 35-17L41-10Q22 1 0 1T-41-10z" fill={c.hem} strokeWidth="2.500" />
      <path d="M-6-52L-16-13M6-52L16-13M0-52V-8" strokeWidth="2.200" /><g fill={SALT} strokeWidth="1.600">{[[-25, -21], [-9, -15], [9, -15], [25, -21]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g>
      <path d="M-10-84H10L12-58Q0-54-12-58z" fill={c.top} />
      <circle cy="-97" r="12" fill={c.skin} /><path d="M12-101Q8-114-3-112Q-16-109-13-91Q-8-103 12-101z" fill={INK} /><circle cx="-14" cy="-93" r="5" fill={INK} strokeWidth="2" /><circle cx="-14" cy="-93" r="2" fill={LAMP} stroke="none" />
      <circle cx="6" cy="-96" r="1.700" fill={INK} stroke="none" /><path d="M2-90q4 3 7 0" fill="none" strokeWidth="2" />
      {hands}
    </g>
  );
}
export const ROSE_DRESS: Dress = { skin: "#a5643c", skirt: ROSE, hem: GOLD, top: SEA, veil: RED };

/** The clay pot with small holes, and a lamp inside. */
export function Pot() {
  return (
    <g strokeWidth="3.500">
      <path d="M-15 0h30l5-8h-40z" fill={WOOD} /><path d="M-13-62Q-37-54-36-32Q-34-8-15-6H15Q34-8 36-32Q37-54 13-62z" fill={CLAY} />
      <path d="M-15-70H15L12-61H-12z" fill={WOOD} /><path d="M-19-70Q0-86 19-70z" fill={CLAY} /><circle cy="-80" r="3.500" fill={LAMP} strokeWidth="2.500" />
      <path d="M-28-50Q0-42 28-50M-33-20Q0-11 33-20" fill="none" stroke={SALT} strokeWidth="2.500" strokeDasharray="1 6" />
      <g className="pf-glow" fill={LAMP} strokeWidth="2">{[[-22, -36], [-8, -34], [8, -34], [22, -36], [-15, -25], [0, -23], [15, -25]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" />)}</g>
    </g>
  );
}

export function Garba({ lit }: { lit: boolean }) {
  return (
    <>
      <circle cx="120" cy="118" r={lit ? 90 : 72} fill={lit ? LAMP : "#d07a2c"} stroke="none" />
      <ellipse cx="120" cy="168" rx="118" ry="24" fill="#6b1d3f" /><ellipse cx="120" cy="167" rx="84" ry="14" fill="none" stroke={GOLD} strokeWidth="3" strokeDasharray="1 9" />
      <g transform="translate(91 140) scale(.86)"><Dancer ticks={false} dress={{ skin: "#7d4a31", skirt: LEAF, hem: PEACH, top: RED }} /></g>
      <g transform="translate(149 140) scale(-.86 .86)"><Dancer ticks={false} man dress={{ skin: "#a5643c", skirt: RED, hem: SEA, top: PEACH }} /></g>
      <g transform="translate(120 184)"><Pot /></g>
      <g transform="translate(41 191) scale(1.18)"><Dancer dress={ROSE_DRESS} /></g>
      <g transform="translate(199 191) scale(-1.18 1.18)"><Dancer man dress={{ skin: "#7d4a31", skirt: GOLD, hem: ROSE, top: SALT }} /></g>
    </>
  );
}

/** The big round drum on the left and the small wooden one on the right. */
export function Tabla({ lit }: { lit: boolean }) {
  const zig = (n: number, a: [number, number], b: [number, number]) => Array.from({ length: n }, (_, i) => `${i ? "L" : "M"}${(i % 2 ? b : a)[0] + (((i % 2 ? b : a)[1] - (i % 2 ? b : a)[0]) * i) / (n - 1)} `);
  const lace = (n: number, a: [number, number], ya: (t: number) => number, b: [number, number], yb: (t: number) => number) => zig(n, a, b).map((p, i) => `${p}${(i % 2 ? yb : ya)(i / (n - 1)).toFixed(1)}`).join("");
  const dip = (y: number, d: number) => (t: number) => y + d * 4 * t * (1 - t);
  return (
    <>
      {lit && <circle cx="120" cy="112" r="98" fill={LAMP} stroke="none" />}
      <path d="M26 178Q28 164 76 164T126 178Q124 194 76 194T26 178z" fill={RED} /><path d="M44 170l-4 20M66 166v26M88 166v26M108 170l4 20" stroke={SALT} strokeWidth="4" />
      <path d="M12 88Q8 150 44 176Q74 186 106 176Q144 150 140 88z" fill={GOLD} /><path className="mm-flat" d="M140 88Q144 150 106 176Q96 180 86 181Q120 150 118 100z" fill="#cf8427" stroke="none" />
      <path d="M12 88Q8 150 44 176Q74 186 106 176Q144 150 140 88" fill="none" />
      <path d={lace(13, [16, 136], dip(96, 14), [44, 106], dip(170, 7))} fill="none" stroke={SALT} strokeWidth="3" />
      <path d="M10 86Q12 112 76 114Q140 112 142 86L140 78H12z" fill={WOOD} /><path d="M12 92Q24 110 76 110T140 92" fill="none" stroke={PEACH} strokeWidth="4" strokeDasharray="5 7" />
      <ellipse cx="76" cy="80" rx="66" ry="22" fill={PEACH} /><ellipse cx="76" cy="80" rx="54" ry="16.500" fill={SALT} strokeWidth="2.500" /><ellipse cx="90" cy="82" rx="21" ry="7.500" fill={INK} strokeWidth="2" />

      <path d="M136 180Q138 168 184 168T232 180Q230 195 184 195T136 180z" fill={SEA} /><path d="M152 173l-3 18M174 169v24M196 169v24M216 173l3 18" stroke={SALT} strokeWidth="4" />
      <path d="M146 62L138 172Q184 190 230 172L222 62z" fill={WOOD} /><path className="mm-flat" d="M222 62L230 172Q216 179 200 181L204 72z" fill="#6f2c22" stroke="none" /><path d="M146 62L138 172Q184 190 230 172L222 62" fill="none" />
      <path d={lace(13, [148, 220], dip(72, 10), [141, 227], dip(168, 9))} fill="none" stroke={SALT} strokeWidth="3" />
      {[154, 174, 194, 214].map((x, i) => <path key={x} d={`M${x - 6} ${118 + [0, 4, 4, 0][i]}h12v13h-12z`} fill={GOLD} strokeWidth="3" />)}
      <path d="M143 62Q146 82 184 83Q222 82 225 62L223 54H145z" fill={CLAY} /><path d="M146 66Q154 79 184 79T222 66" fill="none" stroke={PEACH} strokeWidth="4" strokeDasharray="5 6" />
      <ellipse cx="184" cy="54" rx="41" ry="15" fill={PEACH} /><ellipse cx="184" cy="54" rx="33" ry="11" fill={SALT} strokeWidth="2.500" /><ellipse cx="184" cy="54" rx="16" ry="5.500" fill={INK} strokeWidth="2" />
    </>
  );
}

const W = 3;
function Bhangra({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
    <g strokeWidth={W}>
      <Limb d="M82 158L66 186H56" fill="#a5643c" /><Limb d="M158 158L174 186H184" fill="#a5643c" />
      <path d="M94 112H146Q170 130 176 158Q160 176 138 168L120 146L102 168Q80 176 64 158Q70 130 94 112z" fill={LAMP} /><path d="M96 126L80 164M144 126L160 164M108 130L98 160M132 130L142 160" fill="none" strokeWidth="2" />
      <Limb d="M100 78L68 66L56 26" fill="#a5643c" w={8} /><Limb d="M140 78L172 66L184 26" fill="#a5643c" w={8} />
      {[[55, -1], [185, 1]].map(([x, s]) => <path key={x} d={`M${x - 6} 24L${x + s * 7 - 5} 6M${x} 21L${x + s * 4} 2M${x + 6} 24L${x + s * 7 + 7} 8`} strokeWidth="4" />)}
      <path d="M100 68H140L148 118Q120 132 92 118z" fill={SEA} /><path d="M104 69L112 118M136 69L128 118M112 84h16M112 98h16" fill="none" strokeWidth="2" />
      <path d="M120 28L92 8Q120-20 148 8z" fill={RED} /><path d="M120 26V-5M120 26L106-2M120 26L134-2" strokeWidth="2" />
      <circle cx="120" cy="48" r="18" fill="#a5643c" /><path d="M105 54Q108 74 120 74T135 54Q120 62 105 54z" fill={INK} strokeWidth="2" /><path d="M100 46Q96 24 120 21Q144 24 140 46Q120 32 100 46z" fill={RED} /><path d="M104 38Q120 22 136 38" fill="none" strokeWidth="2" />
      <circle cx="113" cy="48" r="2" fill={INK} stroke="none" /><circle cx="127" cy="48" r="2" fill={INK} stroke="none" />
    </g>
    </>
  );
}
function Bihu({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
    <g strokeWidth={W}>
      {/* the drum beside her */}
      <path d="M14 146Q44 134 76 146V182Q44 194 14 182z" fill={CLAY} /><ellipse cx="14" cy="164" rx="7" ry="18" fill={SALT} /><ellipse cx="76" cy="164" rx="7" ry="18" fill={INK} /><path d="M22 143L34 189L44 139L54 189L66 142" fill="none" strokeWidth="2" />
      <path d="M118 188h12M146 188h12" strokeWidth="7" />
      <path d="M116 106H156Q170 140 166 184Q136 192 108 184Q108 140 116 106z" fill={PEACH} /><path d="M108 172Q136 180 166 172M109 162Q136 170 167 162" fill="none" stroke={RED} strokeWidth="4" /><path d="M136 110V164" strokeWidth="2" />
      <Limb d="M154 74L190 78L218 58" fill="#b57548" /><path d="M214 62L216 42L224 38M220 62L230 48" fill="none" strokeWidth="4" />
      <path d="M116 70H156L156 108Q136 114 116 108z" fill={RED} /><path d="M118 72L156 104M116 84L146 109" fill="none" strokeWidth="2" /><Limb d="M118 76L92 94L114 108" fill="#b57548" />
      <circle cx="140" cy="48" r="17" fill="#b57548" /><path d="M157 44Q152 26 134 29Q118 32 122 56Q130 40 157 44z" fill={INK} /><circle cx="117" cy="46" r="9" fill={INK} />
      <g fill="#f08bb0" strokeWidth="2">{[[108, 38], [113, 31], [121, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.500" />)}</g>
      <circle cx="146" cy="49" r="2" fill={INK} stroke="none" /><path d="M141 57q5 4 9 0" fill="none" strokeWidth="2" />
    </g>
    </>
  );
}
function Bharatanatyam({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
    <g strokeWidth={W}>
      <Limb d="M104 118L64 142L92 180L74 187" fill="#8a5232" w={9} /><Limb d="M136 118L176 142L148 180L166 187" fill="#8a5232" w={9} />
      {[[88, 173], [152, 173]].map(([x, y]) => <g key={x} fill={GOLD} strokeWidth="1.800">{[-8, 0, 8].flatMap((dx) => [0, 6].map((dy) => <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r="3" />))}</g>)}
      <path d="M100 114H140L160 148Q152 152 146 150L150 168Q120 184 90 168L94 150Q88 152 80 148z" fill={ROSE} /><path d="M120 116V176M114 118L104 174M126 118L136 174M108 118L94 166M132 118L146 166" fill="none" strokeWidth="2" />
      <Limb d="M103 78L66 82L34 74" fill="#8a5232" /><path d="M38 76L30 56M34 74L22 60M34 74L20 70" strokeWidth="4" /><Limb d="M137 78L170 58L146 20" fill="#8a5232" /><path d="M148 22L138 4M146 20L150 2M146 20L132 12" strokeWidth="4" />
      <path d="M102 70H138L140 114Q120 120 100 114z" fill={LEAF} /><path d="M104 72L138 104M108 72Q120 90 132 72" fill="none" strokeWidth="2" /><path d="M100 110Q120 117 140 110" stroke={GOLD} strokeWidth="6" fill="none" />
      <circle cx="120" cy="46" r="18" fill="#8a5232" /><path d="M102 46Q100 26 120 25T138 46Q134 34 120 34T102 46z" fill={INK} /><path d="M120 28V38" stroke={SALT} strokeWidth="3" />
      <g fill={SALT} strokeWidth="1.800">{[-60, -36, -12, 12, 36, 60].map((a) => <circle key={a} cx={120 + 23 * Math.sin((a * Math.PI) / 180)} cy={45 - 23 * Math.cos((a * Math.PI) / 180)} r="4.500" />)}</g>
      <circle cx="113" cy="47" r="2.200" fill={INK} stroke="none" /><circle cx="127" cy="47" r="2.200" fill={INK} stroke="none" /><path d="M114 55q6 4 12 0" fill="none" strokeWidth="2" />
    </g>
    </>
  );
}
function Ektara({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
    <g strokeWidth={W}>
      <path d="M78 132L108 24H116L90 134zM162 132L132 24H124L150 134z" fill={GOLD} /><path d="M120 20V142" strokeWidth="2" />
      <path d="M106 4H134V32Q120 40 106 32z" fill={CLAY} /><path d="M106 14h28M106 24h28" strokeWidth="2" /><path d="M134 16H158M158 8v16" strokeWidth="6" />
      <path d="M72 130L80 182Q120 200 160 182L168 130z" fill={CLAY} /><ellipse cx="120" cy="131" rx="48" ry="12" fill={SALT} /><ellipse cx="120" cy="131" rx="38" ry="7.500" fill={PEACH} strokeWidth="2" />
      <path d="M76 154Q120 170 164 154M79 172Q120 190 161 172" fill="none" strokeWidth="2" /><path d="M88 161l8 14 8-10 8 12 8-11 8 11 8-12 8 10 8-14" fill="none" stroke={LAMP} strokeWidth="3" />
    </g>
    </>
  );
}
function Bansuri({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
    <g strokeWidth={W} transform="rotate(-24 120 110)">
      <path d="M212 118Q226 136 214 160M212 118Q206 140 200 158" fill="none" strokeWidth="2.500" /><path d="M208 158h12l3 18h-18zM194 156h12l3 18h-18z" fill={ROSE} strokeWidth="2" />
      <path d="M8 98H232V122H8z" fill={GOLD} /><ellipse cx="8" cy="110" rx="5" ry="12" fill={INK} /><path d="M24 98v24M32 98v24M74 98v24M82 98v24M204 98v24M212 98v24M222 98v24" stroke={RED} strokeWidth="5" />
      <ellipse cx="54" cy="109" rx="7" ry="5" fill={INK} strokeWidth="1" />{[100, 117, 134, 154, 171, 188].map((x) => <circle key={x} cx={x} cy="109" r="4.500" fill={INK} strokeWidth="1" />)}
    </g>
    </>
  );
}
function Sitar({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
    <g strokeWidth={W} transform="translate(56 142) rotate(-36)">
      <circle cx="158" cy="28" r="17" fill={GOLD} />
      <path d="M22-12H198Q208-12 208 0T198 12H22z" fill={WOOD} />{[44, 58, 72, 86, 100, 114, 128, 142, 156].map((x) => <path key={x} d={`M${x}-12Q${x + 5} 0 ${x} 12`} fill="none" stroke={LAMP} strokeWidth="3" />)}
      {[70, 94, 118].map((x) => <path key={x} d={`M${x}-14v-11M${x - 4}-26h8`} strokeWidth="4" />)}{[176, 190].map((x) => <path key={x} d={`M${x}-14v-14M${x - 5}-29h10M${x} 14v12M${x - 5} 27h10`} strokeWidth="4" />)}
      <path d="M36-13Q18-44-14-42Q-46-36-46 0T-14 42Q18 44 36 13z" fill={CLAY} /><path d="M24-14Q8-30-13-29Q-32-25-32 0T-13 29Q8 30 24 14" fill="none" stroke={PEACH} strokeWidth="3" />
      <path d="M-18-12V12" strokeWidth="7" /><path d="M-30-4H200M-30 4H200" stroke={SALT} strokeWidth="1.800" />
    </g>
    </>
  );
}
export const PERFORMERS: Record<string, (p: { lit: boolean }) => ReactNode> = { garba: Garba, tabla: Tabla, bhangra: Bhangra, bihu: Bihu, bharatanatyam: Bharatanatyam, ektara: Ektara, bansuri: Bansuri, sitar: Sitar, ghoomar: Ghoomar, cheraw: Cheraw, "dollu-kunitha": DolluKunitha, santoor: Santoor, "jal-tarang": JalTarang, shehnai: Shehnai };
