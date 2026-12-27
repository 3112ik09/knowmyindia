// A dollu kunitha drummer with the big drum tied to the waist. 240 by 200, feet at y 192, like the others in app/map/Performers.tsx.
const INK = "#34102f", SALT = "#fff3dc", LAMP = "#ffc83d", RED = "#e5432d", PEACH = "#ffd9a0", WOOD = "#8f4a2c", SKIN = "#8a4f30";
const Limb = ({ d, w = 8, fill = SKIN }: { d: string; w?: number; fill?: string }) => <g fill="none"><path d={d} strokeWidth={w + 7} /><path d={d} stroke={fill} strokeWidth={w} /></g>;
export function DolluKunitha({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
      <g strokeWidth="3">
        <Limb d="M104 140L84 162L88 187H78" /><Limb d="M136 140L160 154L152 187H162" /><path d="M82 178h12M146 178h12" stroke={LAMP} strokeWidth="5" />
        <path d="M100 128H140Q166 140 172 160L160 172Q142 172 120 152Q104 172 82 174L70 164Q76 142 100 128z" fill={SALT} /><path d="M112 146L88 168M130 148L158 164" fill="none" strokeWidth="2" />
        <path d="M96 60Q120 50 144 60L140 112H100z" fill={SKIN} /><path d="M95 61Q120 72 145 61L146 92H133L132 78Q120 82 108 78L107 92H94z" fill={LAMP} strokeWidth="2.500" />
        {/* the drum, with its ropes and the cloth that ties it */}
        <path d="M58 88Q120 66 178 82V136Q120 154 58 134z" fill={WOOD} /><path d="M62 90L74 137L87 80L101 142L115 76L129 143L143 76L157 139L171 82" fill="none" strokeWidth="6" /><path d="M62 90L74 137L87 80L101 142L115 76L129 143L143 76L157 139L171 82" fill="none" stroke={PEACH} strokeWidth="2.500" />
        <path d="M94 78Q102 110 94 142M144 76Q152 108 144 143" fill="none" strokeWidth="14" /><path d="M94 78Q102 110 94 142M144 76Q152 108 144 143" fill="none" stroke={RED} strokeWidth="8" /><path d="M90 142L80 164L90 160L98 166L100 142z" fill={RED} strokeWidth="2.500" />
        <ellipse cx="58" cy="111" rx="8" ry="24" fill={PEACH} /><ellipse cx="178" cy="109" rx="13" ry="28" fill={PEACH} /><ellipse cx="179" cy="109" rx="8" ry="21" fill={SALT} strokeWidth="2" /><ellipse cx="180" cy="109" rx="3" ry="8" fill={WOOD} stroke="none" />
        <Limb d="M98 66L58 66L38 98" /><path d="M36 98L44 108" stroke={SKIN} strokeWidth="6" /><Limb d="M142 66L180 52L206 72" /><path d="M210 64L188 100" strokeWidth="9" /><path d="M210 64L188 100" stroke={LAMP} strokeWidth="4" /><circle cx="206" cy="72" r="6" fill={SKIN} strokeWidth="2.500" />
        <circle cx="120" cy="40" r="18" fill={SKIN} /><path d="M136 28Q154 30 150 56L140 52Q142 42 134 36z" fill={RED} /><path d="M101 38Q94 12 118 9Q146 8 140 38Q120 26 101 38z" fill={RED} /><path d="M102 30Q118 14 138 18M108 32Q124 22 140 28" fill="none" strokeWidth="2" />
        <circle cx="113" cy="41" r="2" fill={INK} stroke="none" /><circle cx="127" cy="41" r="2" fill={INK} stroke="none" /><path d="M110 48Q120 43 130 48Q120 50 110 48z" fill={INK} strokeWidth="2" /><path d="M114 52q6 4 12 0" fill="none" strokeWidth="2" />
      </g>
    </>
  );
}
