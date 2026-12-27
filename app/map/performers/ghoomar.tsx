// A ghoomar dancer who turns: the skirt is wide open. 240 by 200, feet at y 192, like the others in app/map/Performers.tsx.
const INK = "#34102f", SALT = "#fff3dc", LAMP = "#ffc83d", RED = "#e5432d", SEA = "#7fe8d6", GREEN = "#2f9484", SKIN = "#a5643c";
const Limb = ({ d, w = 7, fill = SKIN }: { d: string; w?: number; fill?: string }) => <g fill="none"><path d={d} strokeWidth={w + 7} /><path d={d} stroke={fill} strokeWidth={w} /></g>;
/** The seams on the hem, from left to right. */
const HEM = [[14, 142], [34, 161], [66, 172], [102, 177], [138, 177], [174, 172], [206, 161], [226, 142]];
export function Ghoomar({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
      <g strokeWidth="3">
        <Limb d="M106 166V187H98M134 166V187H142" /><path d="M101 180h10M129 180h10" stroke={LAMP} strokeWidth="4" />
        <path d="M100 30Q74 62 58 104Q76 118 100 112H140Q168 116 186 100Q166 62 140 30z" fill={LAMP} /><path d="M61 101Q78 113 98 108M142 108Q164 112 182 98" fill="none" stroke={RED} strokeWidth="4" />
        {/* the skirt, from a little above */}
        <path d="M14 142Q10 128 34 122Q70 108 102 108H138Q170 108 206 122Q230 128 226 142Q214 156 206 161Q192 172 174 172Q158 180 138 177Q120 183 102 177Q82 180 66 172Q48 172 34 161Q22 156 14 142z" fill={RED} />
        {[0, 2, 4, 6].map((i) => { const [a, b] = [HEM[i], HEM[i + 1]], x = (n: number) => 102 + n * 5.1; return <path key={i} d={`M${x(i)} 108Q${(x(i) + a[0]) / 2 + (i < 3 ? -8 : 8)} 122 ${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + (i - 3) * 2} ${(a[1] + b[1]) / 2 + 5} ${b[0]} ${b[1]}Q${(x(i + 1) + b[0]) / 2 + (i < 3 ? -6 : 8)} 124 ${x(i + 1)} 108z`} fill={i % 4 ? SEA : LAMP} strokeWidth="2" />; })}
        <path d="M16 139Q30 156 66 166Q120 180 174 166Q210 156 224 139" fill="none" strokeWidth="9" /><path d="M16 139Q30 156 66 166Q120 180 174 166Q210 156 224 139" fill="none" stroke={GREEN} strokeWidth="5" />
        <g fill={SALT} strokeWidth="1.8">{[[42, 143], [72, 151], [104, 155], [136, 155], [168, 151], [198, 143]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.6" />)}</g>
        <Limb d="M138 72L170 56L156 16" /><Limb d="M102 72L70 88L36 78" /><path d="M156 16L160 5M36 78L26 73" stroke={SKIN} strokeWidth="5" /><path d="M160 27l8-3M162 34l8-3M52 79l-2 8M59 81l-2 8" stroke={SALT} strokeWidth="4" />
        <path d="M101 66Q120 58 139 66L136 92L144 108Q120 118 96 108L104 92z" fill={GREEN} /><path d="M98 106Q120 114 142 106" fill="none" stroke={LAMP} strokeWidth="4" /><path d="M101 66L111 63L139 94V104z" fill={LAMP} strokeWidth="2.500" />
        <path d="M97 54Q92 18 120 18T143 54Q134 66 120 66T97 54z" fill={LAMP} /><path d="M102 48Q104 28 120 28T138 48Q138 62 120 62T102 48z" fill={INK} strokeWidth="1" /><path d="M104 48Q106 37 120 33Q134 37 136 48Q134 61 120 61T104 48z" fill={SKIN} strokeWidth="1" />
        <path d="M120 28V36" stroke={SALT} strokeWidth="3" /><circle cx="120" cy="38" r="3" fill={RED} strokeWidth="1.500" /><circle cx="113" cy="47" r="2" fill={INK} stroke="none" /><circle cx="127" cy="47" r="2" fill={INK} stroke="none" /><path d="M114 54q6 5 12 0" fill="none" strokeWidth="2" />
      </g>
    </>
  );
}
