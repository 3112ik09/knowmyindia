// Makes each guide's hello (words and audio) and the audio of every line that never changes. Run it after changing a spoken line.
// node scripts/voices.mjs, or for one language: node scripts/voices.mjs ta    Only what is missing is made, so nothing is paid for twice.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import env from "@next/env";
import { fixedLines } from "../lib/fixed.ts";
import { GUIDES } from "../lib/guides.ts";
import { LANGUAGES } from "../lib/languages.ts";
import { speak, think } from "../lib/sarvam.ts";
env.loadEnvConfig(process.env.KMI_ROOT ?? process.cwd(), true, { info() {}, error: console.error });

const HELLO = "content/hello.json", HELLO_SECONDS = 6, LINE_SECONDS = 10;
const hello = existsSync(HELLO) ? JSON.parse(readFileSync(HELLO, "utf8")) : {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Sarvam allows only so many calls in a minute, so a refused or slow one waits and tries again. */
async function record(text, language, speaker, tries = 6) {
  try { return Buffer.from(await new Response(await speak(text, language, speaker)).arrayBuffer()); }
  catch (e) { if (![429, 0].includes(e.status) || !tries) throw e; await wait(8000); return record(text, language, speaker, tries - 1); }
}

/** Length of an MP3 with a steady bitrate, from its first frame. */
function seconds(mp3) {
  let i = mp3.subarray(0, 3).toString() === "ID3" ? 10 + ((mp3[6] << 21) | (mp3[7] << 14) | (mp3[8] << 7) | mp3[9]) : 0;
  while (i < mp3.length - 4 && !(mp3[i] === 0xff && (mp3[i + 1] & 0xe0) === 0xe0)) i++;
  const first = (mp3[i + 1] & 0x18) === 0x18;
  const kbit = (first ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[mp3[i + 2] >> 4];
  return ((mp3.length - i) * 8) / (kbit * 1000);
}

/** The words come from Sarvam. We only check them, and ask again if they do not fit. */
async function makeHello(language, g) {
  const system = `You are ${g.latin}, a friendly young ${g.is} who shows visitors around India. You speak ${LANGUAGES[language]}. A visitor has just met you, and you have bowed to them.
Write what you say out loud: exactly two short sentences, at most 14 words in total. First say hello and tell them your name, written exactly as "${g.name}". Then invite them to travel around India together with you. You are alone, so it is "with me", never "with us".
Sound natural and warm, the way people really talk. ${g.manner ? `How you speak: ${g.manner} Do not add a word for "you" where people would leave it out. ` : ""}Say only that. No emoji, and no words from another language.
Reply only with JSON: {"say": string}`;
  const schema = { type: "object", additionalProperties: false, required: ["say"], properties: { say: { type: "string" } } };
  for (let n = 0; n < 6; n++) {
    const text = String(JSON.parse(await think(system, "Say hello.", schema)).say ?? "").trim();
    const sentences = text.split(/[.!?।]+/).filter((s) => s.trim()).length;
    const foreign = g.tag !== "en" && /[A-Za-z]/.test(text);
    if (!text.includes(g.name) || sentences !== 2 || foreign) { console.log(`  not used: ${text}`); continue; }
    const mp3 = await record(text, language, g.speaker);
    if (seconds(mp3) > HELLO_SECONDS) { console.log(`  too long (${seconds(mp3).toFixed(1)} s): ${text}`); continue; }
    return { text, mp3 };
  }
  throw new Error(`No usable hello for ${g.latin}. Run this again.`);
}

const only = process.argv[2];
for (const [language, g] of Object.entries(GUIDES).filter(([, g]) => !only || g.tag === only)) {
  const words = JSON.parse(readFileSync(`content/${g.tag}.json`, "utf8")), folder = `public/audio/${g.tag}`;
  mkdirSync(folder, { recursive: true });
  let fresh = null;
  if (hello[language]?.guide !== g.latin) {
    fresh = await makeHello(language, g);
    hello[language] = { guide: g.latin, text: fresh.text };
    writeFileSync(HELLO, JSON.stringify(hello, null, 2) + "\n");
  }
  const lines = fixedLines(g, words, hello[language].text);
  if (fresh) writeFileSync(`public${lines[0].file}`, fresh.mp3);
  console.log(`${g.latin}: ${hello[language].text}`);
  const todo = lines.filter((l) => !existsSync(`public${l.file}`));
  await Promise.all([1, 2, 3, 4].map(async () => { for (let l = todo.shift(); l; l = todo.shift()) writeFileSync(`public${l.file}`, await record(l.text, language, l.speaker)); }));
  for (const l of lines) {
    const path = `public${l.file}`;
    const s = seconds(readFileSync(path));
    console.log(`  ${s.toFixed(1)} s  ${l.id}${s > LINE_SECONDS ? "  TOO LONG" : ""}`);
    if (s > LINE_SECONDS) process.exitCode = 1;
  }
  // Recordings of lines that have changed since.
  const keep = new Set(lines.map((l) => l.file.split("/").pop()));
  for (const f of readdirSync(folder)) if (f.endsWith(".mp3") && !keep.has(f)) rmSync(`${folder}/${f}`);
}
