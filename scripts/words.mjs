// Fills in the words that a language file does not have yet, with a first draft from Sarvam's translation.
// node scripts/words.mjs hi    Words that are already there are kept. A person must read the result before "checked" becomes true.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import env from "@next/env";
import { GUIDES } from "../lib/guides.ts";
import { translate } from "../lib/sarvam.ts";
env.loadEnvConfig(process.env.KMI_ROOT ?? process.cwd(), true, { info() {}, error: console.error });

const tag = process.argv[2], found = Object.entries(GUIDES).find(([, g]) => g.tag === tag);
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
    for (const [k, v] of Object.entries(en)) { const x = fill(v, old?.[k], at ? `${at}.${k}` : k); if (x === undefined) missing.push({ out, k, en: v, at: `${at}.${k}` }); out[k] = x; }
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
/** A few lines go in one call. If they do not come back as the same number of lines, each goes alone. */
async function translated(lines) {
  const back = (await draft(lines.join("\n"))).split("\n").map((x) => x.trim()).filter(Boolean);
  return back.length === lines.length ? back : Promise.all(lines.map((l) => draft(l)));
}
const groups = [];
for (const m of missing) { const last = groups.at(-1); if (last && last.length < 8 && last.reduce((n, x) => n + x.en.length, 0) + m.en.length < 700) last.push(m); else groups.push([m]); }
await Promise.all([1, 2, 3].map(async () => {
  for (let g = groups.shift(); g; g = groups.shift()) {
    // The guide's name goes in and comes out again, because the marker itself would be translated.
    const texts = await translated(g.map((m) => m.en.replaceAll("{guide}", guide.latin)));
    g.forEach((m, i) => {
      m.out[m.k] = m.en.includes("{guide}") ? texts[i].replaceAll(guide.name, "{guide}") : texts[i];
      console.log(`${m.at}: ${m.out[m.k]}${m.en.includes("{guide}") && !m.out[m.k].includes("{guide}") ? "   <- put {guide} back by hand" : ""}`);
    });
    writeFileSync(path, JSON.stringify(words, null, 2) + "\n"); // so that a failure loses nothing
  }
}));
words.checked = drafts === 0 && had.checked === true;
writeFileSync(path, JSON.stringify(words, null, 2) + "\n");
console.log(`${path}: ${drafts} new drafts.`);
