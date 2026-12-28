// The welcome: India at sunrise, the name, one line and one button. The monuments can be tapped for a small surprise.
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Stack, useTurns } from "./Turns";
import Monument from "../map/Monuments";
import { noteSound, whisperSound } from "../place/visit/sounds";
import "./welcome.css";

export type Words = { tag: string; line: string; pick: string };
const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", PEACH = "#ffd9a0", LAMP = "#ffc83d", PLUM = "#8f2a48";
/** How long a surprise lasts. */
const PLAY = 2800;

/** Drawn over a monument, in the monument's own units. */
const Over = ({ children, className = "" }: { children: ReactNode; className?: string }) => <svg className={`wl-over ${className}`} viewBox="-4 -4 248 202" aria-hidden="true" focusable="false">{children}</svg>;
/** Blown air: a line that curls at its end. */
const Curl = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" strokeLinecap="round">{([[INK, 11], [SEA, 5]] as const).map(([c, w]) => <path key={c} d="M0 0H44Q62 0 62-14 60-26 48-24 39-20 44-12" stroke={c} strokeWidth={w} />)}</g>
);
const Bat = () => <path d="M0 5Q-5-3-13-4-22-12-32-4-24-3-23 6-15 2-10 9-4 7 0 14 4 7 10 9 15 2 23 6 24-3 32-4 22-12 13-4 5-3 0 5z" fill={INK} stroke={SALT} strokeWidth="2.200" />;
const Flame = () => <><path d="M0 0Q-13-10-6-24-3-32 1-40 4-28 9-22 13-9 0 0z" fill={LAMP} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M0-4Q-5-10 0-19 5-10 0-4z" fill={SALT} /></>;

/** The little windows of Hawa Mahal, as they stand in its drawing: a row's foot, how many, and their height. */
const WINDOWS = [[46, 1, 28], [78, 3, 25], [110, 5, 25], [144, 7, 26]].flatMap(([y, n, h], row) => Array.from({ length: n }, (_, i) => ({ x: 120 + (i - (n - 1) / 2) * 27, y, h, row })));

/** What a tap shows. Each one is true to its place. */
const SURPRISE: Record<string, ReactNode> = {
  // the small windows open, and the wind comes through
  "hawa-mahal": <><g stroke={INK} strokeWidth="2.200" strokeLinejoin="round">{WINDOWS.map(({ x, y, h, row }) => (
    <g key={`${x} ${y}`} className="wl-open" style={{ animationDelay: `${row * 0.12}s` }}>
      <path d={`M${x - 7} ${y - 3}v${-h * 0.5}q7-8 14 0v${h * 0.5}z`} fill={SALT} /><path d={`M${x - 7} ${y - 3}v${-h * 0.5}l-5-3v${h * 0.5 + 5}zM${x + 7} ${y - 3}v${-h * 0.5}l5-3v${h * 0.5 + 5}z`} fill="#2a7f86" />
    </g>))}</g><g className="wl-gust"><Curl x={150} y={62} k={0.9} /></g><g className="wl-gust wl-late"><Curl x={196} y={122} k={0.8} /></g></>,
  // a clap at the gate travels up, and the lamp on the hill answers
  golconda: <><g fill="none" stroke={SEA} strokeWidth="6" strokeLinecap="round">{[0, 1, 2].map((i) => <path key={i} className="wl-clap" style={{ animationDelay: `${i * 0.18}s` }} d={`M${96 + i * 22} ${150 - i * 28}q22-2 26-26`} />)}</g><g transform="translate(187 6) scale(1.250)"><g className="wl-flare"><Flame /></g></g></>,
  // a whisper runs round the wall under the dome: a strong voice, and the waves behind it
  "gol-gumbaz": <g transform="translate(120 74)"><g className="wl-round"><g fill="none" strokeLinecap="round">{([[INK, 19], [SEA, 11]] as const).map(([c, w]) => <path key={c} d="M0-84A84 84 0 0 0-54-64M-66-52A84 84 0 0 0-80-26M-84-10A84 84 0 0 0-84 4" stroke={c} strokeWidth={w} />)}</g><circle cy="-84" r="16" fill={SEA} stroke={INK} strokeWidth="4.500" /></g></g>,
  // the sun crosses the sky, and the shadow on the wheel goes the other way. The wheel itself does not turn
  konark: <g transform="translate(84 130)"><g className="wl-hour"><path d="M-9 8L0 60 9 8z" fill={INK} stroke={SALT} strokeWidth="2.500" strokeLinejoin="round" /><circle cy="-88" r="15" fill={LAMP} stroke={INK} strokeWidth="4.500" /></g></g>,
  // bats fly out of the dark passage
  daulatabad: <g transform="translate(122 150)">{[1, 2, 3].map((n) => <g key={n} className={`wl-bat wl-bat-${n}`}><g className="wl-flap"><g transform="scale(1.7)"><Bat /></g></g></g>)}</g>,
  // the pillars ring, one after the other
  hampi: <>{[190, 97, 143].map((x, i) => <g key={x} className="wl-ring" style={{ animationDelay: `${i * 0.38}s` }}><path d={`M${x - 14} 98h28v46h-28z`} fill={SEA} fillOpacity=".9" stroke={INK} strokeWidth="3" /><path d={`M${x - 5} 146V98M${x + 5} 146V98`} stroke={INK} strokeWidth="3" /><g transform={`translate(${x} 34)`} fill={SALT} stroke={INK} strokeWidth="3.500" strokeLinejoin="round"><path d="M4 0V-28L20-23V-15L9-18V2" /><ellipse cx="1" cy="2" rx="9" ry="7" /></g></g>)}</>,
};
const SOUND: Record<string, (muted: boolean) => void> = {
  hampi: (muted) => noteSound(muted, [523, 392, 440].map((pitch, i) => ({ pitch, at: i * 0.38 }))),
  "gol-gumbaz": whisperSound,
};
/** From the back to the front. */
const PLACES = ["daulatabad", "gol-gumbaz", "golconda", "hawa-mahal", "hampi", "konark"];

const RAYS = Array.from({ length: 24 }, (_, i) => { const at = (k: number) => { const a = ((i * 2 + k) * Math.PI) / 24; return `${Math.round(1500 * Math.cos(a))} ${Math.round(1500 * Math.sin(a))}`; }; return `M0 0L${at(0)} ${at(1)}z`; }).join("");

function Boat() {
  return (
    <svg viewBox="-60 -96 124 132" aria-hidden="true" focusable="false">
      <g stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-50 4Q-20 14 52-10Q42 30 14 32H-20Q-42 28-50 4z" fill={PLUM} /><path d="M-8 6V-74" fill="none" />
        <path d="M-34-26Q4-66 40-88Q44-40 24-10Q-4-14-34-26z" fill={SALT} /><path d="M-19-36Q10-30 34-34" fill="none" stroke={RED} strokeWidth="7" />
      </g>
    </svg>
  );
}

export default function Welcome({ words: open, names, first, title, on, muted, href, onPick }: {
  words: Words[]; /** The six places, in the browser's language. */ names: Record<string, string>; first: string; title: string;
  /** This is what the visitor sees now. */ on: boolean; muted: boolean; href: string; onPick: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { turns, now } = useTurns(open, first, on);
  const [playing, setPlaying] = useState<Record<string, number>>({});
  const [last, setLast] = useState(""); // only the last one tapped shows its name, so that names never cover each other
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  useEffect(() => { const all = timers.current; return () => Object.values(all).forEach(clearTimeout); }, []);

  function surprise(id: string) {
    if (playing[id]) return;
    SOUND[id]?.(muted); setLast(id);
    setPlaying((p) => ({ ...p, [id]: 1 }));
    timers.current[id] = setTimeout(() => setPlaying((p) => ({ ...p, [id]: 0 })), PLAY);
  }
  const all = (k: "line" | "pick") => <Stack words={turns.map((w) => ({ tag: w.tag, text: w[k] }))} now={now} first={first} />;

  return (
    <section className="wl" data-on={on} inert={!on}>
      <header>
        <h1 lang="en">{title}</h1>
        <p className="wl-words">{all("line")}</p>
      </header>
      {/* A real link, so it also works before the page has woken up. The link itself stays still. Only what is drawn in it moves. */}
      <a className="wl-pick" href={href} onClick={onPick}><span className="wl-face"><span className="wl-words">{all("pick")}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 2.500h7V11h5.500L12 21.500 3 11h5.500z" /></svg></span></a>
      {/* Sarvam's own file and wording, by the rules on sarvam.ai/brand-guidelines: white on dark, no effects, smaller than our own name. */}
      <a className="wl-sarvam" lang="en" href="https://www.sarvam.ai" target="_blank" rel="noreferrer" aria-label="Powered by Sarvam AI">Powered by <img src="/sarvam-wordmark-white.svg" alt="" width="82" height="13" /></a>
      <div className="wl-picture">
        <div className="wl-sky" aria-hidden="true">
          <svg className="wl-rays" viewBox="-1500 -1500 3000 3000"><path d={RAYS} /></svg>
          <div className="wl-night" />
          <svg className="wl-sun" viewBox="-106 -106 212 212"><circle r="102" fill={SALT} stroke={INK} strokeWidth="5" /><circle r="90" fill={PEACH} /></svg>
        </div>
        <svg className="wl-hills" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 210V120Q90 30 210 74T430 60 640 66 830 50 1010 110V210z" /></svg>
        {PLACES.map((id) => (
          <button key={id} type="button" className={`wl-m wl-${id}`} data-playing={!!playing[id]} aria-label={names[id]} onClick={() => surprise(id)}>
            <Monument id={id} lit={!!playing[id] && id === "golconda"} />
            {id === "hawa-mahal" && <Over className="wl-wind"><g><Curl x={172} y={44} k={0.8} /></g><g><Curl x={-34} y={84} k={0.7} /></g></Over>}
            {id === "golconda" && <Over><g transform="translate(187 55) scale(.420)"><circle className="wl-glow" cy="-16" r="34" fill={PEACH} /><g className="wl-flame"><Flame /></g></g></Over>}
          </button>
        ))}
        {/* a surprise is in front of every monument, or the front row would hide those behind */}
        {PLACES.map((id) => !!playing[id] && <div key={id} className={`wl-front wl-${id}`}><Over className="wl-surprise">{SURPRISE[id]}</Over></div>)}
        {/* its name, for the eye only: the button has already said it */}
        {!!playing[last] && <strong className={`wl-name wl-${last}`} lang={first} aria-hidden="true">{names[last]}</strong>}
        <div className="wl-water" aria-hidden="true">
          <svg className="wl-waves"><defs><pattern id="wl-waves" width="72" height="48" patternUnits="userSpaceOnUse"><path d="M4 16q16-15 32 0t32 0M-32 40q16-15 32 0t32 0M40 40q16-15 32 0t32 0" fill="none" stroke="#0b474f" strokeWidth="4.500" strokeLinecap="round" /></pattern></defs><rect width="100%" height="100%" fill="url(#wl-waves)" /></svg>
          {/* the sun on the water */}
          <svg className="wl-shine" viewBox="-100 0 200 100" preserveAspectRatio="none"><path d="M-78 8H70M-52 25H62M-60 42H34M-26 59H46M-32 76H12" stroke={PEACH} strokeWidth="7" strokeLinecap="round" /></svg>
        </div>
        <div className="wl-boat" aria-hidden="true"><div><Boat /></div></div>
        <div className="wl-dim" aria-hidden="true" />
      </div>
    </section>
  );
}
