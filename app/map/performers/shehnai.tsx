// The shehnai on the map: a slim dark pipe that opens to a brass bell, with a string of marigolds.
const INK = "#34102f", SALT = "#fff3dc", LAMP = "#ffc83d", PEACH = "#ffd9a0", GOLD = "#f0b03f", RED = "#e5432d", WOOD = "#7a3626", ORANGE = "#f28a2e";
export function Shehnai({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
      <g strokeWidth="3" transform="translate(120 104) rotate(-42)">
        <path d="M90 4Q100 20 92 36M90 4Q84 20 80 32" fill="none" strokeWidth="2.500" /><path d="M88 36h8l3 14h-14z" fill={RED} strokeWidth="2.500" />
        <path d="M76-4L108-3V3L76 4z" fill={GOLD} /><path d="M106-3L124-9Q128 0 124 9L106 3z" fill={PEACH} /><ellipse cx="96" rx="5" ry="17" fill={SALT} />
        <path d="M-66-17L78-9V9L-66 17z" fill={WOOD} /><path d="M-64-11L76-5" stroke="#a4552f" strokeWidth="4" /><path d="M70-11h9v22h-9z" fill={GOLD} strokeWidth="2.500" />
        {[-46, -28, -10, 8, 26, 44, 60].map((x) => <circle key={x} cx={x} r="4.800" fill={INK} stroke={PEACH} strokeWidth="1.800" />)}
        <path d="M-122-44Q-104-20-64-17V17Q-104 20-122 44z" fill={GOLD} /><path d="M-114-30Q-98-13-68-11" fill="none" stroke={PEACH} strokeWidth="5" /><path d="M-70-20h9v40h-9z" fill={GOLD} strokeWidth="2.500" />
        <ellipse cx="-122" rx="13" ry="44" fill={LAMP} /><ellipse cx="-123" rx="8" ry="35" fill={INK} strokeWidth="2" />
      </g>
      <g strokeWidth="2">{[[104, 158], [116, 170], [130, 179], [146, 185], [162, 187], [178, 185], [194, 179], [208, 170], [220, 158]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="8" fill={i % 2 ? ORANGE : LAMP} />)}</g>
    </>
  );
}
