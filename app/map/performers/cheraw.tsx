// Cheraw on the map: a dancer high over two bamboo poles, and someone at each end of them.
const INK = "#34102f", SALT = "#fff3dc", LAMP = "#ffc83d", RED = "#e5432d", GREEN = "#2f9461", BAMBOO = "#d8cf62", SKIN = "#b97a4c";
const Limb = ({ d, w = 7 }: { d: string; w?: number }) => <g fill="none"><path d={d} strokeWidth={w + 6} /><path d={d} stroke={SKIN} strokeWidth={w} /></g>;
const Holder = ({ wrap }: { wrap: string }) => (
  <g><path d="M4 190Q0 168 20 164L42 172Q50 184 44 191z" fill={wrap} /><path d="M10 168Q8 136 28 130Q42 130 42 146L38 172z" fill={SALT} /><path d="M12 158Q14 138 28 130L36 132Q28 146 28 170z" fill={RED} strokeWidth="2.500" />
    <circle cx="38" cy="120" r="12" fill={SKIN} /><path d="M16 118Q38 104 60 118L42 98Q38 95 34 98z" fill={LAMP} /><circle cx="43" cy="122" r="1.800" fill={INK} stroke="none" /><Limb d="M34 146L52 176" w={6} /></g>
);
export function Cheraw({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <circle cx="120" cy="108" r="96" fill={LAMP} stroke="none" />}
      <g strokeWidth="3">
        {[173, 186].map((y) => <g key={y} fill="none" strokeLinecap="round"><path d={`M38 ${y}H202`} strokeWidth="13" /><path d={`M38 ${y}H202`} stroke={BAMBOO} strokeWidth="7" /><path d={`M76 ${y - 4}v8M108 ${y - 4}v8M140 ${y - 4}v8M170 ${y - 4}v8`} strokeWidth="2.500" /></g>)}
        <Holder wrap={GREEN} /><g transform="matrix(-1 0 0 1 240 0)"><Holder wrap={INK} /></g>
        <Limb d="M110 128V156H102" /><Limb d="M131 126L140 142L134 148" />
        <path d="M103 84H137Q148 106 146 132Q120 142 96 134Q92 106 103 84z" fill={RED} /><path d="M97 103Q120 110 145 102" fill="none" stroke={INK} strokeWidth="12" /><path d="M97 103Q120 110 145 102M97 122Q120 131 146 121" fill="none" stroke={SALT} strokeWidth="4" />
        <Limb d="M103 62L82 78L102 90" /><Limb d="M137 62L158 78L138 90" />
        <path d="M102 56Q120 48 138 56L136 88H104z" fill={SALT} /><path d="M104 71H136" stroke={RED} strokeWidth="6" /><path d="M104 78H136" stroke={GREEN} strokeWidth="3" />
        <path d="M103 36Q99 56 108 58H132Q141 56 137 36z" fill={INK} /><circle cx="120" cy="39" r="16" fill={SKIN} /><path d="M112 53Q120 62 128 53" fill="none" stroke={LAMP} strokeWidth="4" />
        {[-44, -22, 0, 22, 44].map((a, i) => <path key={a} transform={`rotate(${a} 120 40)`} d="M116 24Q113 8 120 0Q127 8 124 24z" fill={i % 2 ? GREEN : RED} strokeWidth="2.500" />)}
        <path d="M102 34Q120 24 138 34L139 25Q120 13 101 25z" fill={LAMP} /><circle cx="114" cy="41" r="2" fill={INK} stroke="none" /><circle cx="126" cy="41" r="2" fill={INK} stroke="none" /><path d="M115 48q5 4 10 0" fill="none" strokeWidth="2" />
      </g>
    </>
  );
}
