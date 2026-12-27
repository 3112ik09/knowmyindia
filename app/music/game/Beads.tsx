// The visitor's own tune, as beads on a thread. Each sound threads one more, and it lights up when it plays.
const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", LAMP = "#ffc83d", PEACH = "#ffd9a0", RED = "#e5432d";
const W = 336;

/** `low`: the notes with the big bead. `at`: the one that sounds now. */
export default function Beads({ notes, low, at }: { notes: readonly string[]; low: string; at: number }) {
  // A short tune has big beads. They get smaller when more come.
  const n = notes.length, per = n <= 8 ? 8 : 16, rows = n > 16 ? 2 : 1, pitch = (W - 20) / per, r = per === 8 ? 14 : 8.6;
  const spot = (i: number) => { const x = 10 + pitch * ((i % per) + 0.5), u = (x / W) * 2 - 1; return { x, y: rows === 1 ? 20 + 13 * (1 - u * u) : 11 + Math.floor(i / per) * 28 + 8 * (1 - u * u) }; };
  const top = (row: number) => (rows === 1 ? 20 : 11 + row * 28), thread = (row: number) => { const y = top(row), sag = rows === 1 ? 26 : 16; return `M2 ${y}Q${W / 2} ${y + sag} ${W - 2} ${y}`; };
  return (
    <svg className="mg-beads" viewBox={`0 0 ${W} 60`} aria-hidden="true" data-count={n}>
      {Array.from({ length: rows }, (_, row) => (
        <g key={row}>
          <path d={thread(row)} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d={thread(row)} fill="none" stroke={PEACH} strokeWidth="2" strokeLinecap="round" />
          {[2, W - 2].map((x) => <circle key={x} cx={x} cy={top(row)} r="4.500" fill={RED} stroke={INK} strokeWidth="2" />)}
        </g>
      ))}
      {Array.from({ length: per * rows }, (_, i) => {
        const { x, y } = spot(i), note = notes[i], big = note === low, on = i === at, size = big ? r : r * 0.74;
        if (note === undefined) return <circle key={i} cx={x} cy={y} r={per === 8 ? 9 : 5} fill="#7a2146" stroke={SEA} strokeWidth={per === 8 ? 2.200 : 1.600} strokeDasharray={per === 8 ? "4 3" : "2.500 2"} />;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g key={`${on}`} className="mg-bead" transform={on ? "scale(1.18)" : undefined} data-on={on} data-note={note}>
              {on && <circle r={size + (per === 8 ? 6 : 4.500)} fill={LAMP} stroke={INK} strokeWidth="1.500" />}
              <circle r={size} fill={big ? SEA : SALT} stroke={INK} strokeWidth={per === 8 ? 2.800 : 2.200} />
              <circle r={size * 0.36} fill={big ? "#1c7f79" : RED} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
