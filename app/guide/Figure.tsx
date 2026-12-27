// The guides, all on one body. Feet at 0 0, about 120 tall. A new guide is a new entry in LOOKS. Poses are in figure.css.
import type { ReactNode } from "react";
import "./figure.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", PEACH = "#ffd9a0", ROSE = "#b83a63", SKY = "#8dbdf0", LEAF = "#7f9a3c", PLUM = "#74305c", HAIR = "#2a0d27", GOLD = "#f0b03f", MAROON = "#9c2438";
/** "rest", "palms" together, "bow", "clap", "show" with one arm up towards something, "lamp" with one hand held out, "gasp" with both hands on the cheeks, or "wave" once and rest again. */
export type Pose = "rest" | "palms" | "bow" | "clap" | "show" | "lamp" | "gasp" | "wave";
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
  kathir: {
    skin: "#96573a", sleeve: SKY,
    legs: <><path d="M-13-36H13L12-3H2L0-24L-2-3H-12z" fill="#454a86" {...line} /><path d="M-14-2h12M2-2h12" stroke={SALT} strokeWidth="6" strokeLinecap="round" /><path d="M-14 1h12M2 1h12" stroke={INK} strokeWidth="2" strokeLinecap="round" /></>,
    behind: <path d="M-17-96q-6 0-5 6q1 5 6 5M17-96q6 0 5 6q-1 5-6 5" fill="#96573a" {...line} />,
    body: <><path d="M-11-77H11Q20-74 18-54V-31H-18V-54Q-20-74-11-77z" fill={SALT} {...line} /><path d="M-7-76Q0-68 7-76" fill="none" stroke={INK} strokeWidth="2" /></>,
    over: (
      <>
        <path d="M-11-77Q-20-74-18-54V-29H-6V-62L-9-77zM11-77Q20-74 18-54V-29H6V-62L9-77z" fill={SKY} {...line} />
        <path d="M-12-69V-31M12-69V-31M-17-58H-7M7-58H17M-17-45H-7M7-45H17" stroke="#454a86" strokeWidth="2" />
        <path d="M-9-78L-3-68L-9-63L-14-74zM9-78L3-68L9-63L14-74z" fill={SKY} {...line} strokeWidth="2" />
      </>
    ),
    hair: (
      <>
        <path d="M-18.500-93Q-23-111-12-114Q-6-121 6-118Q19-118 18.500-93Q15-96 14.500-102Q3-101-6-106Q-12-104-14.500-101Q-15-96-18.500-93z" fill={HAIR} stroke={HAIR} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-10.500-97.500q3.500-2 7 0M3.500-97.500q3.500-2 7 0" fill="none" stroke={HAIR} strokeWidth="2.200" strokeLinecap="round" />
      </>
    ),
  },
  lakshmi: {
    skin: "#a06038", sleeve: PLUM,
    legs: (
      <>
        <path d="M-9-1h7M2-1h7" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M-13-40H13Q17-20 18-3Q0 1-18-3Q-17-20-13-40z" fill={LEAF} {...line} />
        <path d="M-17.500-9Q0-5 17.500-9L18-3Q0 1-18-3z" fill={PEACH} stroke={INK} strokeWidth="1.500" strokeLinejoin="round" />
        <path d="M-5-34L-7-7M0-34V-6M5-34L7-7" stroke={INK} strokeWidth="1.600" strokeLinecap="round" />
      </>
    ),
    behind: <circle cx="14" cy="-109" r="8.500" fill={HAIR} {...line} />,
    body: <><path d="M-10-77H10Q18-74 16-54L15-34Q0-29-15-34L-16-54Q-18-74-10-77z" fill={PLUM} {...line} /><path d="M-7-77Q0-66 7-77z" fill="#a06038" {...line} strokeWidth="2" /></>,
    over: <><path d="M5-78L16-75Q19-62 16-50L15-33Q0-28-15-33L-16-50Q0-58 5-78z" fill={LEAF} {...line} /><path d="M5-78Q0-58-16-50L-15.500-44Q6-52 11-76.500z" fill={PEACH} stroke={INK} strokeWidth="1.500" strokeLinejoin="round" /></>,
    hair: (
      <>
        <path d="M-18.500-87Q-23-114 0-115Q23-114 18.500-87Q17-99-5-109Q-13-100-18.500-87z" fill={HAIR} stroke={HAIR} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-18-84v4M18-84v4" stroke={INK} strokeWidth="6" strokeLinecap="round" /><path d="M-18-84v4M18-84v4" stroke={PEACH} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  kiran: {
    skin: "#81492f", sleeve: GOLD,
    legs: <><path d="M-12-32H12L12-4H2L0-22L-2-4H-12z" fill={SALT} {...line} /><path d="M-13-2h11M2-2h11" stroke={INK} strokeWidth="6.500" strokeLinecap="round" /><path d="M-12-2.500h9M3-2.500h9" stroke="#b5703c" strokeWidth="3" strokeLinecap="round" /></>,
    behind: <path d="M-17-96q-6 0-5 6q1 5 6 5M17-96q6 0 5 6q-1 5-6 5" fill="#81492f" {...line} />,
    body: <><path d="M-10-77H10Q18-74 17-54L19-25Q0-20-19-25L-17-54Q-18-74-10-77z" fill={GOLD} {...line} /><path d="M-6-77Q0-69 6-77z" fill="#81492f" {...line} strokeWidth="2" /><path d="M0-72V-52" stroke={INK} strokeWidth="1.800" /><path d="M0-66h.1M0-58h.1" stroke={INK} strokeWidth="4" strokeLinecap="round" /></>,
    // a folded shawl over one shoulder, with a woven edge
    over: <><path d="M5-78L15-75Q17-60 16-29L4-28Q6-56 5-78z" fill={MAROON} {...line} /><path d="M4.500-38L16-39L16-29L4-28z" fill={PEACH} stroke={INK} strokeWidth="1.500" strokeLinejoin="round" /><path d="M5-31l2.500-4 2.500 4 2.500-4 2.500 4" fill="none" stroke={MAROON} strokeWidth="1.800" strokeLinejoin="round" /></>,
    hair: (
      <>
        <path d="M-18.500-92Q-22-106-14-111Q-12-119-3-117Q4-122 10-116Q19-115 18-105Q20-98 18.500-92Q15-97 14-102Q8-101 4-105Q-2-100-8-104Q-13-102-14-99Q-16-95-18.500-92z" fill={HAIR} stroke={HAIR} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-10.500-97.500q3.500-2 7 0M3.500-97.500q3.500-2 7 0" fill="none" stroke={HAIR} strokeWidth="2.200" strokeLinecap="round" /><path d="M-5.500-86.500Q-3-88.500 0-87Q3-88.500 5.500-86.500" fill="none" stroke={HAIR} strokeWidth="2.600" strokeLinecap="round" />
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
