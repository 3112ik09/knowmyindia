// Stops the build if a Sarvam or Google key is in a file that Git could commit.
// `node scripts/check-key.mjs built` looks in the built app instead, where the browser's files and source maps are. Set SARVAM_API_KEY to a made-up key for the build and for this.
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const built = process.argv[2] === "built";
const key = process.env.SARVAM_API_KEY, google = process.env.GEMINI_API_KEY; // the Google key is only for measure/, never for the app
let files = [];
if (built) {
  if (!key || !existsSync(".next/static")) { console.error("Build the app first, with SARVAM_API_KEY set. A made-up key is enough."); process.exit(1); }
  files = readdirSync(".next", { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)).filter((f) => !/^\.next\/(cache|dev)\//.test(f));
} else try {
  files = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean);
} catch {
  console.log("Not a Git repository yet, so the key check was skipped.");
}
const bad = files.filter((f) => {
  if (!existsSync(f)) return false;
  const text = readFileSync(f, "utf8");
  return /sk_[a-z0-9]{6,}_[A-Za-z0-9]{16,}/.test(text) || /AIza[\w-]{30,}|\bAQ\.[\w-]{20,}/.test(text) || (key && text.includes(key)) || (google && text.includes(google)) || (f.startsWith(".next/static/") && text.includes("api-subscription-key"));
});
if (bad.length) {
  console.error(`A Sarvam or Google key, or the code that sends it, is in: ${bad.join(", ")}. Remove it, then replace the key in the Sarvam dashboard or Google AI Studio.`);
  process.exit(1);
}
if (files.length) console.log(`No key found in the ${built ? "built app" : "project files"}.`);
