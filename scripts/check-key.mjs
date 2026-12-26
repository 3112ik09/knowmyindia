// Stops the build if a Sarvam key is in a file that Git could commit.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
let files = [];
try {
  files = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean);
} catch {
  console.log("Not a Git repository yet, so the key check was skipped.");
}
const key = process.env.SARVAM_API_KEY;
const bad = files.filter((f) => {
  if (!existsSync(f)) return false;
  const text = readFileSync(f, "utf8");
  return /sk_[a-z0-9]{6,}_[A-Za-z0-9]{16,}/.test(text) || (key && text.includes(key));
});
if (bad.length) {
  console.error(`A Sarvam key is in: ${bad.join(", ")}. Remove it, then replace the key in the Sarvam dashboard.`);
  process.exit(1);
}
if (files.length) console.log("No key found in the project files.");
