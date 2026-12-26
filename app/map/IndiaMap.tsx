"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { MAP } from "@/lib/india-outline";
import { readStamps } from "@/lib/stamps";
import { STAND } from "./stands";
import Monument from "./Monuments";
import "./map.css";

type MapPlace = { id: string; name: string; doThis: string; ready: boolean };
const TRAVEL_MS = 600;

// Stamps live in this browser, so the server draws none and they appear after the page wakes up.
const watchStamps = (changed: () => void) => { window.addEventListener("storage", changed); return () => window.removeEventListener("storage", changed); };
const stampList = () => readStamps().join(" ");

export default function IndiaMap({ places, children }: { places: MapPlace[]; children: ReactNode }) {
  const router = useRouter();
  const done = useSyncExternalStore(watchStamps, stampList, () => "").split(" ");
  const [going, setGoing] = useState<string | null>(null);
  const timer = useRef(0);

  // Coming back must show the whole map, also when the browser kept the old page alive.
  useEffect(() => {
    const reset = () => { clearTimeout(timer.current); setGoing(null); };
    window.addEventListener("pageshow", reset);
    return () => { window.removeEventListener("pageshow", reset); reset(); };
  }, []);

  function travel(e: MouseEvent<HTMLAnchorElement>, id: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the link goes there directly
    e.preventDefault();
    if (going) return;
    setGoing(id);
    timer.current = window.setTimeout(() => router.push(`/place/${id}`), TRAVEL_MS);
  }

  const at = (id: string) => {
    const { tall, wide } = STAND[id];
    return { "--tx": tall[0] / MAP.w, "--ty": tall[1], "--wx": wide[0] / MAP.w, "--wy": wide[1] } as CSSProperties;
  };

  return (
    <main className="mm" data-going={going ? "" : undefined}>
      <header><h1>Know My India</h1><p>India&rsquo;s monuments do things. Tap one.</p></header>
      <div className="mm-fit">
        <div className="mm-stage" style={going ? at(going) : undefined}>
          {children}
          {places.filter((p) => STAND[p.id]).map((p) => {
            const stamped = p.ready && done.includes(p.id);
            const inside = (
              <>
                <Monument id={p.id} lit={stamped} />
                <span className="mm-name"><strong>{p.name}</strong>{" "}<span>{p.doThis}{p.ready ? <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.500L8.500 6 3 10.500" /></svg> : <em>, soon</em>}</span></span>
                {stamped && <span className="mm-stamp"><svg viewBox="0 0 24 14" aria-hidden="true"><path d="M4 7l6 5L20 2" /></svg>Done</span>}
              </>
            );
            return p.ready
              ? <Link key={p.id} href={`/place/${p.id}`} prefetch className="mm-place" style={at(p.id)} onClick={(e) => travel(e, p.id)}>{inside}</Link>
              : <div key={p.id} className="mm-place mm-soon" style={at(p.id)}>{inside}</div>;
          })}
        </div>
      </div>
      <p className="mm-credit">Source: Survey of India, Government of India. Simplified map.</p>
    </main>
  );
}
