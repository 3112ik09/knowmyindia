"use client";
// The map. The guide stands beside it and suggests a place. The visitor says yes, no or another name, or taps a place at any time.
// It is one map with three worlds. Changing worlds changes the drawings, the colours and the address, and nothing is loaded again.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import type { Kit } from "@/lib/content";
import { MAP } from "@/lib/india-outline";
import { readStamps } from "@/lib/stamps";
import { mapPath, pathOf, SOON, worldIn, WORLDS, type World } from "@/lib/worlds";
import { through } from "../doors/through";
import GuideBox, { Tools } from "./GuideBox";
import Glyph from "./Glyph";
import { DOTS, STAND } from "./stands";
import { suggestion } from "./suggest";
import Monument from "./Monuments";
import { useMapTalk } from "./useMapTalk";
import "./map.css";

type MapPlace = { id: string; world: World; name: string; doThis: string };
const TRAVEL_MS = 600;
/** Another world has to be seen before we go into a place there. */
const TURN_MS = 450;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const plainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

// Stamps live in this browser, so the server draws none and they appear after the page wakes up.
const watchStamps = (changed: () => void) => { window.addEventListener("storage", changed); return () => window.removeEventListener("storage", changed); };
const stampList = () => readStamps().join(" ");

/** `resting`: the page was opened with live calls switched off, so there is no mic. Every place still opens with a tap. */
export default function IndiaMap({ kit, mock, resting, places, children }: { kit: Kit; mock: boolean; resting: boolean; places: MapPlace[]; children: ReactNode }) {
  const { guide, words } = kit, t = words.common, w = words.worlds;
  const router = useRouter();
  const world = worldIn(useSearchParams().get("world")), here = places.filter((p) => p.world === world);
  const done = useSyncExternalStore(watchStamps, stampList, () => "").split(" ");
  const [going, setGoing] = useState<string | null>(null);
  const [offered, setOffered] = useState<string | null>(null);
  const [settling, setSettling] = useState(false); // a double tap on "somewhere else" must not skip a place
  const [asked, setAsked] = useState<string | null>(null); // they asked for one that is still to come
  const [leaving, setLeaving] = useState(false); // also while the map still turns to the world of that place
  const [first] = useState(world), [came] = useState(through.now);
  const settle = useRef(0), timer = useRef(0), offeredNow = useRef<string | null>(null), onWay = useRef(false);

  const talk = useMapTalk({
    kit, resting, leaving, offered: () => offeredNow.current,
    onAnswer(a, said) {
      if (a.do === "visit" && a.place) travel(a.place, said);
      else if (a.do === "world" && a.world) { setAsked(a.soon ?? null); if (a.world === world) { offeredNow.current = null; next(true); } else turnTo(a.world); }
      else if (a.do === "next") next();
      else talk.say("unclear");
    },
  });
  const { say, quiet } = talk;
  function suggest(id: string | null, otherwise: string) { offeredNow.current = id; setOffered(id); setSettling(true); clearTimeout(settle.current); settle.current = window.setTimeout(() => setSettling(false), 450); say(id ? `go-${id}` : otherwise); }

  /** The next place without a stamp, after the one just offered. When this world is finished, it is one in another world. `onlyHere`: they asked for this world. */
  function next(onlyHere = false) {
    if (!here.length) { talk.v.stop(); return suggest(null, ""); } // nothing can be opened here yet, and the box says so
    const s = suggestion(places, readStamps(), world, offeredNow.current, onlyHere);
    if ("id" in s) suggest(s.id, ""); else suggest(null, s.say);
  }
  /** The address changes, and the map follows it. So Back, Forward and a refresh work. */
  function turnTo(to: World) { if (to !== world) window.history.pushState(null, "", mapPath(guide.tag, to)); }

  // On arriving, and in every new world, the guide suggests a place there.
  useEffect(() => {
    if (onWay.current) return;
    offeredNow.current = null;
    const x = setTimeout(() => { setOffered(null); next(); }, 300);
    return () => clearTimeout(x);
  }, [world]); // eslint-disable-line react-hooks/exhaustive-deps
  // Coming back must show the whole map, also when the browser kept the old page alive.
  useEffect(() => {
    through.now = null;
    const reset = () => { clearTimeout(timer.current); onWay.current = false; setGoing(null); setLeaving(false); };
    window.addEventListener("pageshow", reset);
    return () => { clearTimeout(settle.current); window.removeEventListener("pageshow", reset); reset(); };
  }, []);
  useEffect(() => { if (!asked) return; const x = setTimeout(() => setAsked(null), 6000); return () => clearTimeout(x); }, [asked]);

  // On a small phone the map is taller than the screen. It opens at the top, with the title and the buttons. A later suggestion
  // that is out of sight, or under the guide's words, comes into view, and the page moves no more than it needs to.
  const opened = useRef(false);
  useEffect(() => {
    if (!offered) return;
    if (!opened.current) { opened.current = true; return; }
    const place = document.querySelector(".mm-place[data-offered=true]")?.getBoundingClientRect(), box = document.querySelector(".mm-guide")?.getBoundingClientRect();
    if (!place || !box) return;
    const beside = box.right <= place.left || box.left >= place.right, floor = (beside ? innerHeight : Math.min(innerHeight, box.top)) - 8;
    const by = place.top < 8 ? place.top - 8 : place.bottom > floor ? place.bottom - floor : 0;
    if (by) window.scrollBy({ top: by, behavior: still() ? "auto" : "smooth" });
  }, [offered]);

  function travel(id: string, said = "") {
    const p = places.find((x) => x.id === id);
    if (going || onWay.current || !p) return;
    talk.leave(said); onWay.current = true; setLeaving(true);
    const open = () => router.push(`${pathOf(p)}?lang=${guide.tag}`);
    if (still()) return open();
    const go = () => { setGoing(id); timer.current = window.setTimeout(open, TRAVEL_MS); };
    if (p.world === world) return go();
    setOffered(null); turnTo(p.world); timer.current = window.setTimeout(go, TURN_MS);
  }
  const at = (id: string) => {
    const { tall, wide } = STAND[id];
    return { "--tx": tall[0] / MAP.w, "--ty": tall[1], "--wx": wide[0] / MAP.w, "--wy": wide[1] } as CSSProperties;
  };
  const offeredIn = places.find((p) => p.id === offered)?.world; // another world is marked in the switch
  const elsewhere = here.length ? undefined : WORLDS.find((x) => places.some((p) => p.world === x));

  return (
    <main className="mm framed" data-world={world} data-turned={world !== first ? "" : undefined} data-came={came ? "" : undefined} data-going={going ? "" : undefined} data-theme={guide.theme} lang={guide.tag}>
      <header>
        <h1>{words.app.title}</h1>
        <Tools kit={kit} talk={talk} />
        <nav className="mm-worlds" aria-label={w.title}>
          {WORLDS.map((x) => <Link key={x} href={mapPath(guide.tag, x)} prefetch={false} aria-current={x === world ? "page" : undefined} data-offered={x === offeredIn && x !== world ? "" : undefined} onClick={(e) => { if (!plainClick(e)) return; e.preventDefault(); if (onWay.current || x === world) return; quiet(); setAsked(null); turnTo(x); }}><Glyph world={x} /><span>{w[x]}</span></Link>)}
        </nav>
      </header>
      <div className="mm-fit">
        <div className="mm-stage" style={going ? at(going) : undefined}>
          {children}
          {here.map((p) => {
            const stamped = done.includes(p.id);
            return (
              <Link key={p.id} href={`${pathOf(p)}?lang=${guide.tag}`} prefetch className="mm-place" data-side={world === "monuments" ? undefined : STAND[p.id].tall[0] < 200 ? "left" : STAND[p.id].tall[0] > 800 ? "right" : undefined} data-offered={p.id === offered} style={at(p.id)} onClick={(e) => { if (plainClick(e)) { e.preventDefault(); travel(p.id); } }}>
                <Monument id={p.id} lit={stamped} />
                <span className="mm-name"><strong>{p.name}</strong>{" "}<span>{p.doThis}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.500L8.500 6 3 10.500" /></svg></span>{world === "music" && !DOTS[p.id] && <em>{w.across}</em>}</span>
                {stamped && <span className="mm-stamp"><svg viewBox="0 0 24 14" aria-hidden="true"><path d="M4 7l6 5L20 2" /></svg><span>{words.map.stamped}</span></span>}
              </Link>
            );
          })}
          {SOON[world].map((id) => (
            <div key={id} className="mm-place mm-soon" data-asked={id === asked} style={at(id)}>
              <Monument id={id} lit={false} />
              <span className="mm-name"><strong>{(w.soon as Record<string, string>)[id]}</strong>{" "}<span>{w.coming}</span></span>
            </div>
          ))}
        </div>
      </div>
      <GuideBox kit={kit} talk={talk} mock={mock} leaving={leaving} showing={!!offered} settling={settling} micNo={words.map.micNo} instead={here.length ? undefined : `${w[world]}: ${w.coming}`}>
        {offered && <><button className="go" onClick={() => travel(offered)}>{words.map.yes}</button><button onClick={() => { quiet(); next(); }}>{words.map.no}</button></>}
        {elsewhere && <button className="go" onClick={() => { quiet(); turnTo(elsewhere); }}>{w[elsewhere]}</button>}
      </GuideBox>
      <p className="mm-credit">{talk.off ? <strong>{t.resting} </strong> : mock && <strong>{t.practice} </strong>}{words.map.credit}</p>
    </main>
  );
}
