// Fills in the words that a language file does not have yet, with a first draft from Sarvam's translation.
// node scripts/words.mjs hi    Words that are already there are kept. More names, as in "hi taj-mahal", are parts to leave alone. A person must read the result before "checked" becomes true.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import env from "@next/env";
import { GUIDES } from "../lib/guides.ts";
import { LANGUAGES } from "../lib/languages.ts";
import { think, translate } from "../lib/sarvam.ts";
env.loadEnvConfig(process.env.KMI_ROOT ?? process.cwd(), true, { info() {}, error: console.error });

const leave = process.argv.slice(3), tag = process.argv[2], found = Object.entries(GUIDES).find(([, g]) => g.tag === tag);
if (!found || tag === "en") { console.error("Which language? For example: node scripts/words.mjs hi"); process.exit(1); }
const [language, guide] = found, path = `content/${tag}.json`;
const master = JSON.parse(readFileSync("content/en.json", "utf8")), had = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
// Finds what is missing first, then asks for a few at a time.
const missing = [];
function fill(en, old, at) {
  if (typeof en === "boolean") return false; // "checked"
  if (typeof en === "object") {
    if (Array.isArray(en) && old) return old;
    const out = Array.isArray(en) ? [] : {};
    for (const [k, v] of Object.entries(en)) { if (old?.[k] === undefined && leave.some((id) => k === id || k === `go-${id}`)) continue; const x = fill(v, old?.[k], at ? `${at}.${k}` : k); if (x === undefined) missing.push({ out, k, en: v, at: `${at}.${k}` }); out[k] = x; }
    return out;
  }
  return old || undefined;
}
const words = fill(master, had, ""), drafts = missing.length;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Sarvam allows only so many calls in a minute, so a refused or slow one waits and tries again. */
async function draft(text, tries = 6) {
  try { return await translate(text, language, guide.is === "man" ? "Male" : "Female"); }
  catch (e) { if (![429, 0].includes(e.status) || !tries) throw e; await wait(8000); return draft(text, tries - 1); }
}
const system = `You translate the words of a playful app about India's monuments, dances and music from English to ${LANGUAGES[language]}, for people who may not read well.
The speaker is ${guide.latin}, a friendly ${guide.is} who guides the visitor and speaks of themselves as a ${guide.is}. ${guide.manner ?? ""}
Use short, everyday spoken words that a ten-year-old knows, in the usual letters of ${LANGUAGES[language]} only. Never use English letters. Keep the meaning exactly and add nothing. A translation is never longer than 130 letters. A button stays as short as a button.
Keep {guide} exactly as it is. Names of places, dances, instruments and organisations are written as they sound. "Sarvam" is a company name. The drum sounds "na" and "ge" are written as they sound: they are not words, and "na" never means "no". The note names "sa", "ga" and "pa" are also written as they sound. "Bauls" are singers of Bengal, "Sadir", "mudras", "dhol" and "pepa" are names: write them as they sound. To "pluck" is to pull a string of an instrument with a finger. A "deer" is the animal.
Each item has an "id" and a "kind" that say where it is used. "Monuments" means famous old buildings to visit, not memorial pillars. "Music" means instruments and playing, not songs. To "clap" is always with the hands. "Players" and "drummers" are the people who play the drums. The two drums of the tabla are never called by the name of another drum, such as dhol, dholak, chenda or mridangam: say tabla, or an everyday word for any drum that is not another drum's name. "Counter-clockwise" is against the way a clock turns. "Invented" people are made up for the game. A "circle" is a ring of dancing people.${master.start && had.start?.invented ? ` "Sarvam" and "AI" are spelled as in: ${had.start.invented.replaceAll("{guide}", guide.name)}` : ""}
The user message is JSON. "already" has names chosen before: use the same ones. Translate only the "items". Reply only with JSON: {"lines": [the translations, in the same order]}`;
/** Sarvam 105B knows the guide's own manner, so it goes first. `about`: the words already chosen, so a name is always the same one. */
async function inManner(items, about, proof = false, tries = 12) {
  const schema = { type: "object", additionalProperties: false, required: ["lines"], properties: { lines: { type: "array", items: { type: "string" }, minItems: items.length, maxItems: items.length } } };
  try {
    const { lines } = JSON.parse(await think(proof ? `${system}\nEach item also has a "draft". You are now the proofreader, a native speaker. Give back the draft if it is right. Mend it if the meaning differs from the English, if a word is wrong, stiff or bookish, if the grammar is wrong, if it does not follow the way ${guide.latin} speaks, or if a thing has another name than in "already".` : system, JSON.stringify({ already: about, items }), schema, false));
    return lines.length === items.length && lines.every((l, i) => l.trim() && items[i].text.includes("{guide}") === l.includes("{guide}") && !/[A-Za-z]/.test(l.replaceAll("{guide}", ""))) ? lines.map((l) => l.trim()) : null;
  } catch (e) { if (e instanceof SyntaxError) return null; if (![429, 0].includes(e.status) || !tries) throw e; await wait(3000 + Math.random() * 5000); return inManner(items, about, proof, tries - 1); }
}
/** The names chosen so far. */
const already = () => Object.fromEntries([...Object.entries(words.places ?? {}).map(([id, p]) => [id, p?.name]), ...["monuments", "dances", "music"].map((w) => [w, words.worlds?.[w]]), ...Object.entries(words.worlds?.soon ?? {})].filter(([, n]) => n));
/** A few lines go in one call. If they do not come back as the same number of lines, each goes alone. */
async function translated(lines) {
  const back = (await draft(lines.join("\n"))).split("\n").map((x) => x.trim()).filter(Boolean);
  return back.length === lines.length ? back : Promise.all(lines.map((l) => draft(l)));
}
const kind = (at) => (/\.name$|soon\.|worlds\.(monuments|dances|music)$/.test(at) ? "only a name, one or two words, never a sentence" : at.includes("called") ? "one or two words a visitor may say" : at.includes("lines") ? "spoken out loud" : at.includes("facts") ? "a fact" : /invented|description/.test(at) ? "small print" : "a button or a short label");
/** Names first, then what is spoken, then the rest, so that later words can follow the earlier ones. */
const order = (m) => (/^(places\.[^.]+\.name|worlds\.(soon\.|monuments|dances|music))/.test(m.at) ? 0 : /(^|\.)lines\./.test(m.at) ? 1 : 2), section = (m) => `${order(m)}${m.at.split(".")[0]}`;
const all = [];
for (const m of missing.sort((a, b) => order(a) - order(b))) { const last = all.at(-1); if (last && section(last[0]) === section(m) && last.length < 6 && last.reduce((n, x) => n + x.en.length, 0) + m.en.length < 260) last.push(m); else all.push([m]); }
for (const step of [0, 1, 2]) { const groups = all.filter((g) => order(g[0]) === step); await Promise.all([1, 2].map(async () => {
  for (let g = groups.shift(); g; g = groups.shift()) {
    const items = g.map((m) => ({ id: m.at, kind: kind(m.at), text: m.en })), about = already(), first = (await inManner(items, about)) ?? (await inManner(items, about));
    const good = first && ((await inManner(items.map((x, i) => ({ ...x, draft: first[i] })), about, true)) ?? first);
    if (good) { g.forEach((m, i) => { m.out[m.k] = good[i]; console.log(`${m.at}: ${good[i]}`); }); writeFileSync(path, JSON.stringify(words, null, 2) + "\n"); continue; }
    console.log("   (the next ones are from Mayura)");
    // The guide's name goes in and comes out again, because the marker itself would be translated.
    const texts = await translated(g.map((m) => m.en.replaceAll("{guide}", guide.latin)));
    g.forEach((m, i) => {
      m.out[m.k] = m.en.includes("{guide}") ? texts[i].replaceAll(guide.name, "{guide}") : texts[i];
      console.log(`${m.at}: ${m.out[m.k]}${m.en.includes("{guide}") && !m.out[m.k].includes("{guide}") ? "   <- put {guide} back by hand" : ""}`);
    });
    writeFileSync(path, JSON.stringify(words, null, 2) + "\n"); // so that a failure loses nothing
  }
})); }
words.checked = drafts === 0 && had.checked === true;
writeFileSync(path, JSON.stringify(words, null, 2) + "\n");
console.log(`${path}: ${drafts} new drafts.`);
