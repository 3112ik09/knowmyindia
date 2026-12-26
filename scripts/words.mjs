// Fills in the words that a language file does not have yet, with a first draft from Sarvam's translation.
// node scripts/words.mjs hi    Words that are already there are kept. A person must read the result before "checked" becomes true.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import env from "@next/env";
import { GUIDES } from "../lib/guides.ts";
import { translate } from "../lib/sarvam.ts";
env.loadEnvConfig(process.cwd(), true, { info() {}, error: console.error });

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
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let m = missing.shift(); m; m = missing.shift()) {
    // The guide's name goes in and comes out again, because the marker itself would be translated.
    const text = await translate(m.en.replaceAll("{guide}", guide.latin), language, guide.is === "man" ? "Male" : "Female");
    m.out[m.k] = m.en.includes("{guide}") ? text.replaceAll(guide.name, "{guide}") : text;
    console.log(`${m.at}: ${m.out[m.k]}${m.en.includes("{guide}") && !m.out[m.k].includes("{guide}") ? "   <- put {guide} back by hand" : ""}`);
  }
}));
words.checked = drafts === 0 && had.checked === true;
writeFileSync(path, JSON.stringify(words, null, 2) + "\n");
console.log(`${path}: ${drafts} new drafts.`);
