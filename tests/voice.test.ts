import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Detector, FRAME_MS, measure, type Heard, type Want } from "@/lib/voice/detect";
import { Ear } from "@/lib/voice/ear";
import { Player, readingTime } from "@/lib/voice/player";
import { toWav } from "@/lib/voice/wav";
import { voiced } from "@/lib/voice/whisper";
import type { SignedLine } from "@/lib/story";

// Made-up sound at 48 kHz, so the measuring is tested too.
const RATE = 48000, FRAME = (RATE * FRAME_MS) / 1000;
let seed = 1;
const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const make = (ms: number, f: (t: number) => number) => Float32Array.from({ length: (RATE * ms) / 1000 }, (_, i) => f(i / RATE) + noise() * 0.002);
const room = (ms: number) => make(ms, () => 0);
const clap = (size = 0.9, fade = 0.012) => { let last = 0; return make(200, (t) => { const x = noise(), y = (x + last) / 2; last = x; return y * size * Math.exp(-t / fade); }); };
/** Syllables of a low voice with overtones, about four a second. */
const talk = (ms: number, size = 0.25) => make(ms, (t) => {
  const inside = t % 0.25, shape = inside < 0.19 ? Math.min(1, inside / 0.03) * Math.min(1, (0.19 - inside) / 0.05) : 0;
  return size * shape * [1, 2, 3, 4, 5].reduce((a, h) => a + Math.sin(2 * Math.PI * 140 * h * t) / h, 0);
});
const hear = (want: Want, sounds: Float32Array[], guide = false) => {
  const d = new Detector(), out: { heard: Heard; at: number }[] = [];
  const all = new Float32Array(sounds.reduce((t, s) => t + s.length, 0));
  sounds.reduce((o, s) => (all.set(s, o), o + s.length), 0);
  let voice = false;
  for (let i = 0; i + FRAME <= all.length; i += FRAME) {
    // As in ear.ts: one answer for each 20 ms, from the last 40 ms.
    if (want === "whisper" && i % (FRAME * 4) === 0 && i) voice = voiced(all.subarray(i - FRAME * 4, i + FRAME * 4), RATE);
    const heard = d.push({ ...measure(all.subarray(i, i + FRAME), RATE), voiced: voice }, want, guide);
    if (heard) out.push({ heard, at: (i / FRAME) * FRAME_MS });
  }
  return out;
};
const names = (want: Want, sounds: Float32Array[], guide = false) => hear(want, sounds, guide).map((h) => h.heard);

describe("the detector", () => {
  test("hears someone who talks as soon as the mic opens, without a pause", () => {
    const vowel = (size: number) => make(1900, (t) => size * (0.6 + 0.4 * Math.sin(2 * Math.PI * 3 * t)) * Math.sin(2 * Math.PI * 180 * t)); // it rises and falls but never stops
    for (const size of [0.08, 0.3]) expect(names("talk", [vowel(size), room(1500)]), String(size)).toEqual(["speech", "silence"]);
    expect(names("talk", [talk(1500), room(1500)])).toEqual(["speech", "silence"]);
  });
  test("a steady fan is not speech, even right after the mic opens", () => {
    for (const size of [0.01, 0.04, 0.1]) expect(names("talk", [make(6000, () => noise() * size)]), String(size)).toEqual([]);
  });
  test("hears a clap, within 150 ms", () => {
    const h = hear("clap", [room(1000), clap(), room(1500)]);
    expect(h.map((x) => x.heard)).toEqual(["clap"]);
    expect(h[0].at - 1000).toBeLessThan(150);
  });
  test("hears a clap in an echoing room and in a noisy one", () => {
    expect(names("clap", [room(1000), clap(0.9, 0.03), room(1500)])).toEqual(["clap"]);
    expect(names("clap", [make(1500, () => noise() * 0.02), clap(), make(1500, () => noise() * 0.02)])).toEqual(["clap"]);
  });
  test("a double clap counts once, and a later clap counts again", () => {
    expect(names("clap", [room(1000), clap(), clap(), room(1500)])).toEqual(["clap"]);
    expect(names("clap", [room(1000), clap(), room(1500), clap(), room(500)])).toEqual(["clap", "clap"]);
  });
  test("speech is speech, never a clap", () => {
    for (const size of [0.05, 0.25, 0.6]) expect(names("clap", [room(1000), talk(2000, size), room(1500)])).toEqual(["speech", "silence"]);
  });
  test("one short shouted word is not a clap", () => {
    // Shaped like real short words: full loudness for about 80 ms, with a lot of high sound.
    const word = make(200, (t) => 0.5 * Math.min(1, t / 0.01) * (t < 0.08 ? 1 : Math.exp(-(t - 0.08) / 0.01)) * Math.sin(2 * Math.PI * 1000 * t));
    expect(names("clap", [room(1000), word, room(1500)])).toEqual([]);
  });
  test("steady noise, a quiet tap and a low thump are nothing", () => {
    expect(names("clap", [make(5000, () => noise() * 0.1)])).toEqual([]);
    expect(names("clap", [room(1000), clap(0.1), room(1500)])).toEqual([]);
    expect(names("clap", [room(1000), make(200, (t) => 0.8 * Math.sin(2 * Math.PI * 90 * t) * Math.exp(-t / 0.02)), room(1500)])).toEqual([]);
  });
  test("a microphone that starts with pure zeros does not make a fan sound like speech", () => {
    expect(names("talk", [new Float32Array(RATE), make(4000, () => noise() * 0.04)])).toEqual([]);
  });
  test("speech starts after about 250 ms and ends after about 1.1 s of silence", () => {
    const h = hear("talk", [room(1000), talk(2000), room(2000)]);
    expect(h.map((x) => x.heard)).toEqual(["speech", "silence"]);
    expect(h[0].at - 1000).toBeGreaterThanOrEqual(240); expect(h[0].at - 1000).toBeLessThan(450);
    expect(h[1].at - 3000).toBeGreaterThan(1000); expect(h[1].at - 3000).toBeLessThan(1300);
  });
  test("a soft voice, or one far from the phone, is heard to its end", () => {
    expect(names("talk", [room(1000), talk(3000, 0.015), room(1800)])).toEqual(["speech", "silence"]);
  });
  test("a short word is not an interruption, and a pause inside a sentence does not end it", () => {
    expect(names("talk", [room(1000), talk(190), room(1500)])).toEqual([]);
    expect(names("talk", [room(1000), talk(1000), room(700), talk(1000), room(1500)])).toEqual(["speech", "silence"]);
  });
  test("while the guide talks, its soft echo is ignored but the visitor is heard", () => {
    expect(names("clap", [room(1000), talk(3000, 0.03)], true)).toEqual([]);
    expect(names("clap", [room(1000), talk(3000, 0.03)])).toContain("speech");
    expect(names("clap", [room(1000), talk(2000, 0.3), room(1500)], true)).toEqual(["speech", "silence"]);
  });
  test("a clap is not taken for speech when waiting for talk, and nothing is heard when nothing is wanted", () => {
    expect(names("talk", [room(1000), clap(0.9, 0.03), room(1500)])).toEqual([]);
    expect(names("nothing", [room(1000), clap(), room(1000), talk(2000), room(1500)])).toEqual([]);
  });
});

describe("waiting for a whisper", () => {
  /** Syllables of breath, about four a second. */
  const whisper = (ms: number, size = 0.03) => make(ms, (t) => {
    const inside = t % 0.25;
    return noise() * size * (inside < 0.2 ? Math.min(1, inside / 0.03) * Math.min(1, (0.2 - inside) / 0.05) : 0);
  });
  const hiss = (ms: number, size: number) => make(ms, () => noise() * size);

  test("whispered syllables count once, soft or close to the phone, in a quiet or a noisy room", () => {
    for (const size of [0.015, 0.03, 0.1, 0.3]) expect(names("whisper", [room(1000), whisper(950, size), room(1500)]), `${size}`).toEqual(["whisper"]);
    expect(names("whisper", [hiss(1500, 0.01), whisper(950, 0.08), hiss(1500, 0.01)])).toEqual(["whisper"]);
  });
  test("it counts when it ends, or after about 1.2 s", () => {
    const short = hear("whisper", [room(1000), whisper(700), room(1500)]);
    expect(short[0].at - 1700).toBeGreaterThan(50); expect(short[0].at - 1700).toBeLessThan(350);
    const long = hear("whisper", [room(1000), whisper(2000), room(500)]);
    expect(long[0].at - 1000).toBeGreaterThan(1100); expect(long[0].at - 1000).toBeLessThan(1400);
  });
  test("talking is speech with the same timing as before, never a whisper", () => {
    for (const size of [0.03, 0.08, 0.14]) {
      const sounds = [room(1000), talk(2000, size), room(1500)];
      expect(names("whisper", sounds)).toEqual(["speech", "silence"]);
      expect(hear("whisper", sounds)[0].at - hear("talk", sounds)[0].at).toBeLessThan(60);
    }
    // A single short word is neither.
    expect(names("whisper", [room(1000), talk(190), room(1500)])).toEqual([]);
  });
  test("a shout is a shout, but not over the guide and not in other moments", () => {
    for (const size of [0.3, 0.6, 0.9]) expect(names("whisper", [room(1000), talk(900, size)])[0], `${size}`).toBe("shout");
    expect(names("whisper", [room(1000), talk(900, 0.9), room(1500)], true)).toEqual(["speech", "silence"]);
    expect(names("talk", [room(1000), talk(900, 0.9), room(1500)])).toEqual(["speech", "silence"]);
  });
  test("a whisper that turns into talking is speech", () => {
    expect(names("whisper", [room(1000), whisper(700), talk(1500, 0.1), room(1500)])).toEqual(["speech", "silence"]);
  });
  test("a hiss is not a whisper: always there, switched on, passing by, or on for a moment", () => {
    expect(names("whisper", [hiss(6000, 0.05)])).toEqual([]);
    expect(names("whisper", [room(1000), hiss(6000, 0.05)])).toEqual([]);
    expect(names("whisper", [room(1000), make(4000, (t) => noise() * 0.05 * Math.sin((Math.PI * t) / 4)), room(1500)])).toEqual([]);
    expect(names("whisper", [room(1000), hiss(2500, 0.05), room(1500)])).toEqual([]);
  });
  test("a clap, taps, a low bump and one short breath are nothing", () => {
    expect(names("whisper", [room(1000), clap(), room(1500)])).toEqual([]);
    expect(names("whisper", [room(1000), clap(0.9, 0.03), room(1500)])).toEqual([]);
    expect(names("whisper", [room(1000), clap(0.1), clap(0.1), clap(0.1), clap(0.1), room(1500)])).toEqual([]);
    // Rumbling, such as a hand on the phone: no voice in it, but it is too low for breath.
    let low = 0, lower = 0;
    expect(names("whisper", [room(1000), make(600, () => { low += (noise() - low) * 0.02; lower += (low - lower) * 0.02; return lower * 2; }), room(1500)])).toEqual([]);
    for (const size of [0.03, 0.1, 0.3]) expect(names("whisper", [room(1000), hiss(240, size), room(1500)]), `${size}`).toEqual([]);
  });
  test("nothing counts while the guide talks, except the visitor talking", () => {
    expect(names("whisper", [room(1000), whisper(950, 0.1), room(1500)], true)).toEqual([]);
    expect(names("whisper", [room(1000), talk(3000, 0.03)], true)).toEqual([]);
    expect(names("whisper", [room(1000), talk(2000, 0.3), room(1500)], true)).toEqual(["speech", "silence"]);
  });
  test("a whisper means nothing to the other moments", () => {
    for (const want of ["clap", "talk", "nothing"] as const) expect(names(want, [room(1000), whisper(950), room(1500)])).not.toContain("whisper");
  });
});

test("when the visitor goes on talking before the first part is text, both parts are handed over as one", async () => {
  let busy = false;
  const sent: Blob[] = [], nothing = () => {};
  const ear = new Ear({ want: () => "talk", guide: () => false, busy: () => busy, onMic: nothing, onClap: nothing, onWhisper: nothing, onShout: nothing, onNothing: nothing,
    onSpeechStart: () => { busy = false; }, onSpeech: (wav) => { sent.push(wav); busy = true; } });
  const hearAll = (s: Float32Array) => { for (let i = 0; i + 960 <= s.length; i += 960) (ear as unknown as { hear(x: Float32Array): void }).hear(s.slice(i, i + 960)); };
  const seconds = (b: Blob) => (b.size - 44) / 32000;
  hearAll(room(1000)); hearAll(talk(2000)); hearAll(room(1500)); hearAll(talk(1000)); hearAll(room(1500));
  expect(sent.length).toBe(2);
  expect(seconds(sent[1]) - seconds(sent[0])).toBeGreaterThan(2);
  busy = false; hearAll(talk(1000)); hearAll(room(1500)); // the first two were answered, so this is new
  expect(seconds(sent[2])).toBeLessThan(seconds(sent[0]));
});

test("speech becomes a 16 kHz mono WAV file, and quiet speech is turned up", async () => {
  const wav = toWav([make(500, (t) => 0.05 * Math.sin(2 * Math.PI * 200 * t)), room(500)], RATE);
  const v = new DataView(await wav.arrayBuffer());
  expect(wav.type).toBe("audio/wav");
  expect([v.getUint32(24, true), v.getUint16(22, true), v.getUint32(40, true), wav.size]).toEqual([16000, 1, 32000, 32044]);
  let peak = 0;
  for (let i = 44; i < wav.size; i += 2) peak = Math.max(peak, Math.abs(v.getInt16(i, true)));
  expect(peak).toBeGreaterThan(0.3 * 32767);
});

describe("the player", () => {
  const line = (mark: string, text = "Salaam! Come, clap with me."): SignedLine => ({ who: "guide", text, language: "en-IN", speaker: "girish_en_documentary", mark });
  class FakeAudio {
    static all: FakeAudio[] = []; static play = () => Promise.resolve();
    src = ""; volume = 1; paused = true; onended: (() => void) | null = null; onerror: (() => void) | null = null;
    constructor() { FakeAudio.all.push(this); }
    play() { this.paused = false; return FakeAudio.play(); }
    pause() { this.paused = true; }
  }
  const mp3 = () => ({ ok: true, status: 200, blob: async () => new Blob(["sound"], { type: "audio/mpeg" }) });
  beforeEach(() => { vi.useFakeTimers(); FakeAudio.all = []; FakeAudio.play = () => Promise.resolve(); vi.stubGlobal("Audio", FakeAudio); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const settle = () => vi.advanceTimersByTimeAsync(5);
  const faded = () => vi.advanceTimersByTimeAsync(120); // a line that is cut off fades out first
  const lasts = async (p: Promise<string>) => { const t = Date.now(); let end = -1, how = ""; void p.then((h) => { end = Date.now(); how = h; }); await vi.advanceTimersByTimeAsync(30_000); return { how, ms: end - t }; };

  test("a line is done when its sound ends", async () => {
    vi.stubGlobal("fetch", async () => mp3());
    const p = new Player(), said = p.say(line("a"));
    await settle();
    expect(p.sounding).toBe(true);
    FakeAudio.all[0].onended!();
    expect(await said).toBe("done"); expect(p.sounding).toBe(false);
  });
  test("with no sound for any reason, it waits a reading time", async () => {
    const read = readingTime(line("a").text);
    const near = (ms: number) => { expect(ms).toBeGreaterThanOrEqual(read - 5); expect(ms).toBeLessThan(read + 50); };
    for (const f of [async () => new Response(null, { status: 204 }), async () => new Response("", { status: 502 }), async () => { throw new Error("offline"); }]) {
      vi.stubGlobal("fetch", f);
      near((await lasts(new Player().say(line("a")))).ms);
    }
    vi.stubGlobal("fetch", async () => mp3());
    FakeAudio.play = () => Promise.reject(new DOMException("blocked", "NotAllowedError"));
    near((await lasts(new Player().say(line("a")))).ms);
    const muted = new Player(); muted.setMuted(true);
    near((await lasts(muted.say(line("a")))).ms);
  });
  test("a server that never answers, and a sound that never ends, do not hang", async () => {
    vi.stubGlobal("fetch", () => new Promise(() => {}));
    const slow = await lasts(new Player().say(line("a")));
    expect(slow.how).toBe("done"); expect(slow.ms).toBeLessThan(7000);
    vi.stubGlobal("fetch", async () => mp3());
    expect((await lasts(new Player().say(line("a")))).how).toBe("done");
  });
  test("a new line or stop fades the old one out quickly, and only then starts the new one", async () => {
    vi.stubGlobal("fetch", async () => mp3());
    const p = new Player(), one = p.say(line("a"));
    await settle();
    const two = p.say(line("b"));
    const el = FakeAudio.all[0], old = el.src;
    expect(await one).toBe("stopped"); await vi.advanceTimersByTimeAsync(50);
    expect(el.src).toBe(old); expect(el.volume).toBeLessThan(0.7); expect(p.sounding).toBe(false);
    await faded();
    expect(FakeAudio.all).toHaveLength(1); expect(el.src).not.toBe(old); expect(el.volume).toBe(1); expect(p.sounding).toBe(true);
    p.stop();
    expect(await two).toBe("stopped"); await faded(); expect(el.paused).toBe(true); expect(el.volume).toBe(1);
    // Stopped while still loading: the sound must not start later.
    const three = p.say(line("c")); p.stop();
    expect(await three).toBe("stopped"); await settle(); expect(p.sounding).toBe(false);
  });
  test("a line still fades out when the page is busy as it is cut off", async () => {
    vi.stubGlobal("fetch", async () => mp3());
    const p = new Player(); void p.say(line("a")); await settle();
    const el = FakeAudio.all[0], stop = vi.spyOn(el, "pause");
    p.stop(); vi.setSystemTime(Date.now() + 130); // nothing else could run for 130 ms
    await vi.advanceTimersByTimeAsync(10);
    expect(stop).not.toHaveBeenCalled(); expect(el.volume).toBeLessThan(1); expect(el.volume).toBeGreaterThan(0.5);
    await faded(); expect(stop).toHaveBeenCalledTimes(1); expect(el.volume).toBe(1);
  });
  test("when lines are skipped quickly, only the last one is heard", async () => {
    vi.stubGlobal("fetch", async () => mp3());
    const heard: string[] = [], p = new Player(); p.onSound = (m) => heard.push(m);
    void p.say(line("a")); await settle();
    for (const m of ["b", "c", "d"]) { void p.say(line(m)); await vi.advanceTimersByTimeAsync(20); }
    await faded();
    expect(heard).toEqual(["a", "d"]); expect(FakeAudio.all[0].paused).toBe(false); expect(FakeAudio.all[0].volume).toBe(1);
  });
  test("prefetched lines are fetched once, and a failed one is tried again", async () => {
    const f = vi.fn(async () => mp3()); vi.stubGlobal("fetch", f);
    const p = new Player(); p.prefetch(line("a")); p.prefetch(line("a")); await settle();
    void p.say(line("a")); await settle();
    expect(f).toHaveBeenCalledTimes(1); p.stop();
    const bad = vi.fn(async () => new Response("", { status: 502 })); vi.stubGlobal("fetch", bad);
    p.prefetch(line("b")); await settle(); p.prefetch(line("b")); await settle();
    expect(bad).toHaveBeenCalledTimes(2);
  });
  test("turning the sound off in the middle of a line stops the sound, and the line still finishes", async () => {
    vi.stubGlobal("fetch", async () => mp3());
    const p = new Player(), said = p.say(line("a"));
    await settle(); p.setMuted(true);
    expect(FakeAudio.all[0].paused).toBe(true);
    expect((await lasts(said)).how).toBe("done");
  });

  describe("while the sound is still arriving", () => {
    class FakeBuffer { updating = false; got: number[] = []; onupdateend: (() => void) | null = null;
      appendBuffer(b: Uint8Array) { this.updating = true; this.got.push(...b); setTimeout(() => { this.updating = false; this.onupdateend?.(); }, 1); } }
    class FakeSource { static last: FakeSource; static isTypeSupported = () => true;
      readyState = "closed"; onsourceopen: (() => void) | null = null; buffer = new FakeBuffer();
      constructor() { FakeSource.last = this; setTimeout(() => { this.readyState = "open"; this.onsourceopen?.(); }, 1); }
      addSourceBuffer() { return this.buffer; } endOfStream() { this.readyState = "ended"; } }
    let part: (b: number) => void, close: () => void, fail: () => void;
    const f = vi.fn();
    beforeEach(() => {
      vi.stubGlobal("MediaSource", FakeSource);
      vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:x"); vi.spyOn(URL, "revokeObjectURL").mockReturnValue();
      f.mockReset().mockImplementation(async () => new Response(new ReadableStream({ start(c) {
        part = (b) => c.enqueue(new Uint8Array([b])); close = () => c.close(); fail = () => c.error(new Error("cut off"));
      } }), { status: 200 }));
      vi.stubGlobal("fetch", f);
    });
    afterEach(() => vi.restoreAllMocks());

    test("it starts with the first part, plays every part in order, and is kept for next time", async () => {
      const p = new Player(), said = p.say(line("a"));
      await settle(); expect(p.sounding).toBe(false);
      part(1); await settle(); expect(p.sounding).toBe(true);
      part(2); part(3); await settle(); close(); await settle();
      expect(FakeSource.last.buffer.got).toEqual([1, 2, 3]); expect(FakeSource.last.readyState).toBe("ended");
      FakeAudio.all[0].onended!(); expect(await said).toBe("done");
      const first = FakeSource.last;
      void p.say(line("a")); await settle();
      expect(p.sounding).toBe(true); expect(f).toHaveBeenCalledTimes(1); expect(FakeSource.last).toBe(first);
    });
    test("if the rest breaks off or never comes, the line still finishes", async () => {
      for (const end of [() => fail(), () => {}]) {
        const p = new Player(), said = p.say(line("a"));
        await settle(); part(1); await settle(); end();
        const l = await lasts(said);
        expect(l.how).toBe("done"); expect(l.ms).toBeLessThan(5000); expect(FakeAudio.all.at(-1)!.paused).toBe(true);
      }
    });
    test("an empty sound waits a reading time", async () => {
      const said = new Player().say(line("a")); await settle(); close();
      expect((await lasts(said)).how).toBe("done");
    });
    test("stop is quick, and parts that come later stay silent but are kept", async () => {
      const p = new Player(), said = p.say(line("a"));
      await settle(); part(1); await settle(); p.stop();
      expect(await said).toBe("stopped"); await faded(); expect(FakeAudio.all[0].paused).toBe(true);
      part(2); close(); await settle();
      expect(p.sounding).toBe(false); expect(FakeSource.last.buffer.got).toEqual([1]);
      void p.say(line("a")); await settle(); expect(p.sounding).toBe(true); expect(f).toHaveBeenCalledTimes(1);
    });
  });
});
