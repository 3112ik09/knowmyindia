"use client";
// "Sound on" and, with a mouse, how loud. Phones have their own volume keys, and an iPhone does not let a page change the volume.
import { useSyncExternalStore, type CSSProperties } from "react";
import { setVolume, volume, watchVolume } from "@/lib/voice/volume";
import "./sound.css";

export default function Sound({ muted, setMuted, on, off }: { muted: boolean; setMuted: (m: boolean) => void; on: string; off: string }) {
  const level = useSyncExternalStore(watchVolume, volume, () => 1), shown = muted ? 0 : Math.round(level * 100);
  function slide(v: number) {
    if (v > 0) { setVolume(v / 100); if (muted) setMuted(false); return; }
    if (volume() < 0.3) setVolume(0.5); // so that "Sound on" can be heard again
    setMuted(true);
  }
  return (
    <span className="sound">
      <button aria-pressed={muted} onClick={() => setMuted(!muted)}>{muted ? off : on}</button>
      <input type="range" min="0" max="100" step="5" value={shown} aria-label={muted ? off : on} aria-valuetext={`${shown}%`} style={{ "--at": `${shown}%` } as CSSProperties} onChange={(e) => slide(Number(e.target.value))} />
    </span>
  );
}
