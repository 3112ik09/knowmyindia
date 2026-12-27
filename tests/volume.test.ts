import { expect, test, vi } from "vitest";
import { follows, setVolume, speakers, volume, watchVolume } from "@/lib/voice/volume";

const fake = (state = "running") => { const node = { gain: { value: 1, setTargetAtTime: vi.fn() }, connect: vi.fn() }; return { c: { state, currentTime: 0, destination: {}, createGain: vi.fn(() => node) } as unknown as AudioContext, node }; };
test("one slider reaches every sound: the guide's voice and everything the browser makes", () => {
  const voice = follows({ volume: 1 }), { c, node } = fake(), heard = vi.fn(), stop = watchVolume(heard);
  expect(speakers(c)).toBe(node); expect(speakers(c)).toBe(node); // one per page, or the sound would be doubled
  expect(node.connect).toHaveBeenCalledExactlyOnceWith(c.destination);
  setVolume(0.5);
  expect(volume()).toBe(0.5); expect(voice.volume).toBe(0.25); expect(node.gain.setTargetAtTime).toHaveBeenLastCalledWith(0.25, 0, 0.02); expect(heard).toHaveBeenCalledOnce();
  const later = fake(); speakers(later.c); expect(later.node.gain.value).toBe(0.25); // a sound that starts later is just as soft
  stop(); setVolume(1); expect(voice.volume).toBe(1); expect(heard).toHaveBeenCalledOnce();
});
test("the volume stays in its range, and a closed page is left alone", () => {
  const gone = fake("closed"); speakers(gone.c);
  setVolume(7); expect(volume()).toBe(1); setVolume(0); expect(volume()).toBe(0.05); setVolume(1);
  expect(gone.node.gain.setTargetAtTime).not.toHaveBeenCalled();
});
test("no sound goes round the slider", async () => {
  const { readFileSync, globSync } = await import("node:fs");
  for (const f of globSync("{app,lib}/**/*.{ts,tsx}")) if (!/lib\/voice\/(volume|ear)\.ts$/.test(f)) expect(readFileSync(f, "utf8"), f).not.toMatch(/connect\(\w+\.destination\)/);
});
