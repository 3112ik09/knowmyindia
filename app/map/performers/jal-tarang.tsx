// The jal tarang on the map: blue and white bowls, each with less water than the one before, a drop in the air and a thin stick on the rim.
const SALT = "#fff3dc", LAMP = "#ffc83d", SEA = "#7fe8d6", BLUE = "#2b5cab", WATER = "#3fb0c4", INSIDE = "#dbe7ee", BAMBOO = "#e9bd78", CLOTH = "#b5303a";
/** The middle of the rim, half of its width, and how full it is. The far bowl comes first. */
const BOWLS = [[122, 70, 42, 0.6], [60, 118, 54, 0.95], [184, 122, 45, 0.25]] as const;
export function JalTarang({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
      <g strokeWidth="3">
        <ellipse cx="120" cy="164" rx="116" ry="27" fill={CLOTH} /><path d="M14 168Q120 204 226 168" fill="none" stroke={LAMP} strokeWidth="3" />
        {BOWLS.map(([x, y, r, water]) => { const wide = r * (0.9 - (1 - water) * 0.42), low = r * (1 - water) * 0.26; return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d={`M${-r * 0.42} ${r * 0.8}V${r}Q0 ${r * 1.14} ${r * 0.42} ${r}V${r * 0.8}z`} fill={SALT} />
            <path d={`M${-r} 0Q${-r * 0.94} ${r * 0.7} ${-r * 0.42} ${r * 0.9}Q0 ${r * 1.04} ${r * 0.42} ${r * 0.9}Q${r * 0.94} ${r * 0.7} ${r} 0z`} fill={SALT} />
            <path d={`M${-r * 0.82} ${r * 0.46}Q0 ${r * 1.02} ${r * 0.82} ${r * 0.46}`} fill="none" stroke={BLUE} strokeWidth="4" />
            {[-0.5, 0, 0.5].map((a) => <circle key={a} cx={a * r} cy={r * (0.56 - a * a * 0.5)} r={r * 0.1} fill={BLUE} stroke="none" />)}
            <ellipse rx={r} ry={r * 0.4} fill={INSIDE} strokeWidth="3.500" />
            <ellipse cy={low} rx={wide} ry={wide * 0.36} fill={WATER} stroke={BLUE} strokeWidth="2" /><ellipse cy={low} rx={wide * 0.5} ry={wide * 0.16} fill="none" stroke={SALT} strokeWidth="2.500" />
          </g>
        ); })}
        <path d="M60 68Q72 84 69 91A9.500 9.500 0 0 1 51 91Q48 84 60 68z" fill={SEA} />
        <path d="M147 114L220 62" strokeWidth="11" /><path d="M147 114L220 62" stroke={BAMBOO} strokeWidth="5" />
      </g>
    </>
  );
}
