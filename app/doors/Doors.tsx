"use client";
// Three doors: a dome, a dancer and a drum. The visitor says one or taps it, it opens, and we go through it onto the map.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { Kit } from "@/lib/content";
import { mapPath, pathOf, WORLDS, type World } from "@/lib/worlds";
import GuideBox, { Tools } from "../map/GuideBox";
import { rays } from "../map/Ground";
import { useMapTalk } from "../map/useMapTalk";
import Doorway from "./Doorway";
import { through } from "./through";
import "../map/map.css";
import "./doors.css";

/** From the tap until the next page, in milliseconds. The map then finishes the movement in 350 more. */
const THROUGH_MS = 600;

export default function Doors({ kit, mock, resting, places }: { kit: Kit; mock: boolean; resting: boolean; places: { id: string; world: World }[] }) {
  const { guide, words } = kit, w = words.worlds, router = useRouter();
  const [open, setOpen] = useState<World | null>(null), [zoom, setZoom] = useState<CSSProperties>();
  const timer = useRef(0), gone = useRef(false), house = useRef<HTMLElement>(null);
  const talk = useMapTalk({
    kit, resting, leaving: !!open, offered: () => null,
    onAnswer(a, said) {
      const p = a.do === "visit" ? places.find((x) => x.id === a.place) : undefined;
      if (p) enter(p.world, said, `${pathOf(p)}?lang=${guide.tag}`);
      else if (a.do === "world" && a.world) enter(a.world, said);
      else talk.say("doors-unclear");
    },
  });

  useEffect(() => {
    through.now = null;
    const first = setTimeout(() => talk.say("doors"), 300);
    const reset = () => { clearTimeout(timer.current); gone.current = false; setOpen(null); setZoom(undefined); };
    window.addEventListener("pageshow", reset);
    return () => { clearTimeout(first); window.removeEventListener("pageshow", reset); reset(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function enter(world: World, said = "", to = mapPath(guide.tag, world)) {
    if (gone.current) return;
    gone.current = true; talk.leave(said);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(to);
    // The camera goes to the middle of this door, until the door is larger than the screen.
    const all = house.current!.getBoundingClientRect(), hole = [...house.current!.querySelectorAll(`[data-door=${world}] .dr-hole`)].map((x) => x.getBoundingClientRect()).find((r) => r.width);
    if (hole) setZoom({ transformOrigin: `${hole.left + hole.width / 2 - all.left}px ${hole.top + hole.height * 0.6 - all.top}px`, "--far": Math.min(12, 1.3 * Math.max(all.width / hole.width, all.height / hole.height)) } as CSSProperties);
    setOpen(world); through.now = world;
    timer.current = window.setTimeout(() => router.push(to), THROUGH_MS);
  }
  const tapped = (e: MouseEvent, world: World) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); enter(world); };

  return (
    <main className="mm dr framed" data-theme={guide.theme} data-open={open ?? undefined} lang={guide.tag}>
      <svg className="dr-rays" viewBox="0 0 994 1130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={rays} fill="var(--ray)" /></svg>
      <header><h1>{words.app.title}</h1><Tools kit={kit} talk={talk} /></header>
      <nav ref={house} className="dr-house" style={zoom} aria-label={w.title}>
        {WORLDS.map((x) => (
          <Link key={x} href={mapPath(guide.tag, x)} prefetch data-door={x} className="dr-door" onClick={(e) => tapped(e, x)}>
            <Doorway world={x} shape="tall" /><Doorway world={x} shape="wide" />
            <span className="dr-name"><strong>{w[x]}</strong>{!places.some((p) => p.world === x) && <small>{w.coming}</small>}</span>
          </Link>
        ))}
      </nav>
      {open && <div className="dr-into" data-world={open} />}
      <GuideBox kit={kit} talk={talk} mock={mock} leaving={!!open} showing micNo={words.worlds.micNo} />
      {(talk.off || mock) && <p className="mm-credit"><strong>{talk.off ? words.common.resting : words.common.practice}</strong></p>}
    </main>
  );
}
