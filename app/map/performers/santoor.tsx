// The santoor on the map: the walnut box with its wide side near us, fine strings over small bridges, and two light hammers.
const SALT = "#fff3dc", SEA = "#7fe8d6", LAMP = "#ffc83d", PEACH = "#ffd9a0", GOLD = "#f0b03f", WOOD = "#7a3b26", WALNUT = "#b5683c";
/** Each row of strings: how far down, half of its length, and the colour of its two bridges. */
const ROWS = [[80, 64, LAMP], [100, 74, SALT], [120, 84, SALT], [140, 94, SEA]] as const;
export function Santoor({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
      <g strokeWidth="3">
        <path d="M34 166v9q10 6 20 0v-9zM186 166v9q10 6 20 0v-9z" fill={WOOD} />
        <path d="M6 154H234V172H6z" fill={WOOD} /><path d="M18 163q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 12-4" fill="none" stroke={GOLD} strokeWidth="2.500" />
        <path d="M50 62H190L234 154H6z" fill={WOOD} /><path d="M57 69H183L221 148H19z" fill={WALNUT} strokeWidth="2" />
        <g stroke={SALT} strokeWidth="2">{ROWS.map(([y, half]) => <path key={y} d={`M${120 - half} ${y - 4}H${116 + half}M${120 - half} ${y}H${116 + half}M${120 - half} ${y + 4}H${116 + half}`} />)}</g>
        {ROWS.map(([y, half, fill], i) => { const x = 120 + (i % 2 ? -1 : 1) * half * 0.62; return <path key={y} d={`M${x - 5} ${y - 7}h10l2 15h-14z`} fill={fill} strokeWidth="2" />; })}
        {ROWS.map(([y, half]) => <circle key={y} cx={118 + half} cy={y} r="4" fill={GOLD} strokeWidth="2" />)}
        {/* the hammers curl up at the head */}
        {[1, -1].map((s) => <g key={s} transform={`translate(${120 + s * 15} 100) scale(${s} 1) rotate(-30)`}><path d="M-4 5Q-11-3-7-11Q-1-17 7-13Q10-10 7-7Q1-8 4 4L5 72Q10 80 7 88Q11 96 7 108Q1 114-5 108Q-9 96-6 88Q-9 80-5 72z" fill={PEACH} strokeWidth="3.200" /></g>)}
      </g>
    </>
  );
}
