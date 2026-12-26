// The guides, all on one body. Feet at 0 0, about 120 tall. A new guide is a new entry in LOOKS. Poses are in figure.css.
import type { ReactNode } from "react";
import "./figure.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", PEACH = "#ffd9a0", ROSE = "#b83a63", HAIR = "#2a0d27";
/** "rest", "palms" together, "bow", "clap", "show" with one arm up towards something, "lamp" with one hand held out, or "gasp" with both hands on the cheeks. */
export type Pose = "rest" | "palms" | "bow" | "clap" | "show" | "lamp" | "gasp";
type Look = { skin: string; sleeve: string; legs: ReactNode; behind: ReactNode; body: ReactNode; hair: ReactNode; /** Over the clothes and under the arms. */ over?: ReactNode };
const line = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** A small printed flower, our own. */
const Flower = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} fill={PEACH}>{[0, 72, 144, 216, 288].map((r) => <circle key={r} transform={`rotate(${r})`} cy="-2.300" r="1.600" />)}<circle r="1.200" fill={SALT} /></g>
);

const LOOKS: Record<string, Look> = {
  meera: {
    skin: "#a5643c", sleeve: ROSE,
    legs: <><path d="M-11-24H-1L-2-3H-10zM1-24H11L10-3H2z" fill={SALT} {...line} /><path d="M-12-2h11M1-2h11" stroke="#8f2a48" strokeWidth="5" strokeLinecap="round" /></>,
    behind: <path d="M-19-96Q-21-117 0-117Q21-117 19-96L17-80H-17z" fill={HAIR} {...line} />,
    body: (
      <>
        <path d="M-10-77H10Q18-74 16-52L21-19Q0-12-21-19L-16-52Q-18-74-10-77z" fill={ROSE} {...line} />
        <path d="M-20-24Q0-17 20-24L21-19Q0-12-21-19z" fill={PEACH} stroke={INK} strokeWidth="1.500" />
        {[[-10, -42], [0, -47], [10, -42], [-13, -30], [-4, -34], [5, -34], [13, -30]].map(([x, y]) => <Flower key={x} x={x} y={y} />)}
      </>
    ),
    over: <path d="M-15-75Q0-62 15-75L18-68Q15-55 0-54Q-9-54-13-60L-14-28L-22-30L-19-68z" fill={PEACH} {...line} strokeWidth="2" />,
    hair: (
      <>
        <path d="M-18-92Q-22-116 0-116Q22-116 18-92Q15-105 0-111Q-15-105-18-92z" fill={HAIR} stroke={HAIR} strokeWidth="2" strokeLinejoin="round" />
        <path d="M16-94Q24-84 19-74Q25-68 19-60Q23-54 18-47" fill="none" stroke={HAIR} strokeWidth="7.500" strokeLinecap="round" /><path d="M14.500-49h7.500" stroke={PEACH} strokeWidth="4" strokeLinecap="round" />
        <circle cx="-17.500" cy="-85" r="2.300" fill={SALT} stroke={INK} strokeWidth="1.200" />
      </>
    ),
  },
  asha: {
    skin: "#8f5231", sleeve: SEA,
    legs: <><path d="M-13-38H13L11-3H2L0-26L-2-3H-11z" fill="#8f2a48" {...line} /><path d="M-13-2h11M2-2h11" stroke={SALT} strokeWidth="6" strokeLinecap="round" /><path d="M-13 1h11M2 1h11" stroke={INK} strokeWidth="2" strokeLinecap="round" /></>,
    behind: <path d="M-21-94Q-23-119 0-119Q23-119 21-94L22-76Q14-70 0-72Q-14-70-22-76z" fill={HAIR} {...line} />,
    body: <><path d="M-10-77H10Q18-74 17-54L18-33Q0-28-18-33L-17-54Q-18-74-10-77z" fill={SEA} {...line} /><path d="M-8-77L0-66L8-77" fill={SALT} {...line} strokeWidth="2" /><path d="M0-65V-31" stroke={INK} strokeWidth="1.600" /></>,
    over: <><path d="M-13-74L14-40" stroke={INK} strokeWidth="6.500" /><path d="M-13-74L14-40" stroke={RED} strokeWidth="3.500" /><path d="M8-43h16v15q-8 3-16 0z" fill={RED} {...line} strokeWidth="2" /><path d="M8-37q8 4 16 0" fill="none" stroke={INK} strokeWidth="1.500" /></>,
    hair: (
      <>
        <path d="M-18.500-88Q-22-116 2-116Q22-114 18.500-88Q18-102 8-108Q-2-96-15-98Q-18-94-18.500-88z" fill={HAIR} stroke={HAIR} strokeWidth="2" strokeLinejoin="round" />
        <g className="gd-glasses" fill="none" stroke={INK} strokeWidth="1.700"><circle cx="-7" cy="-92.500" r="6" /><circle cx="7" cy="-92.500" r="6" /><path d="M-1-93q1-1.200 2 0" /></g>
      </>
    ),
  },
};

function Arm({ look }: { look: Look }) {
  // Drawn twice, so the ink never crosses the elbow.
  return (["ink", "colour"] as const).map((k) => {
    const ink = k === "ink";
    return (
      <g key={k} className="gd-shoulder" strokeLinecap="round">
        <g transform="translate(0 17)"><g className="gd-elbow">
          <path d="M0 0V15" stroke={ink ? INK : look.skin} strokeWidth={ink ? 10.5 : 6} />
          <g transform="translate(0 17)"><g className="gd-hand"><ellipse cy="4.500" rx="3.600" ry="6.500" fill={look.skin} stroke={ink ? INK : "none"} strokeWidth="4.500" /></g></g>
        </g></g>
        <path d="M0 0V17" stroke={ink ? INK : look.sleeve} strokeWidth={ink ? 12.5 : 8} />
      </g>
    );
  });
}

export default function Figure({ who, pose = "rest", talking = false }: { who: string; pose?: Pose; talking?: boolean }) {
  const look = LOOKS[who];
  return (
    <g className={`gd gd-${pose}${talking ? " gd-talking" : ""}`}>
      {look.legs}
      <g className="gd-top">
        <g className="gd-head">{look.behind}</g>
        {look.body}{look.over}
        <g className="gd-head">
          <circle cy="-92" r="17.500" fill={look.skin} {...line} />
          <g className="gd-open" fill={INK}><circle cx="-7" cy="-92" r="2.500" /><circle cx="7" cy="-92" r="2.500" /></g>
          <path className="gd-shut" d="M-10-92q3 3 6 0M4-92q3 3 6 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path className="gd-smile" d="M-6-83q6 6 12 0" fill="none" stroke={INK} strokeWidth="2.400" strokeLinecap="round" />
          <ellipse className="gd-mouth" cy="-81.500" rx="4.500" ry="3.500" fill={INK} />
          {look.hair}
        </g>
        <g transform="translate(-15.500 -69)" className="gd-left"><Arm look={look} /></g>
        <g transform="translate(15.500 -69) scale(-1 1)" className="gd-right"><Arm look={look} /></g>
      </g>
    </g>
  );
}
