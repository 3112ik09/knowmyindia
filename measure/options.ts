// What the command was asked to do, and when it must say no. Kept apart from run.ts so that it can be tested.
import { TROUBLES, type Trouble } from "./fake";
import { MAX_CALLS } from "./measure";

export type Plan = { check: boolean; dry: boolean; trouble: Trouble; max: number; runs: number };
/** Returns the reason when it will not start. It looks at no key: run.ts does that, after this. */
export function plan(args: string[], env: Record<string, string | undefined>, troubles: readonly string[] = TROUBLES): Plan | string {
  const has = (f: string) => args.includes(f), value = (f: string) => args.find((a) => a.startsWith(`${f}=`))?.slice(f.length + 1);
  const odd = args.find((a) => !["--dry", "--check", "--yes-spend-credit"].includes(a) && !/^--(max|runs|fake)=/.test(a));
  if (odd) return `I do not know the option ${odd}.`;
  const max = Number(value("--max") ?? MAX_CALLS), trouble = (value("--fake") ?? "none") as Trouble, dry = has("--dry"), check = has("--check"), runs = Number(value("--runs") ?? 2);
  if (!Number.isInteger(max) || max < 1 || max > MAX_CALLS) return `--max must be a whole number from 1 to ${MAX_CALLS}.`;
  if (runs !== 1 && runs !== 2) return "--runs must be 1 or 2.";
  if (!troubles.includes(trouble)) return `--fake must be one of: ${troubles.join(", ")}.`;
  if (dry && has("--yes-spend-credit")) return "Choose one: --dry or --yes-spend-credit.";
  if (value("--fake") && !dry) return "--fake works only with --dry.";
  if (!dry && !check) {
    if (!has("--yes-spend-credit")) return "This makes real calls and spends credit. Add --yes-spend-credit, or use --dry for a pretend run.";
    if (env.SARVAM_MOCK !== "0") return "Live mode is off. Start the command with SARVAM_MOCK=0.";
  }
  return { check, dry, trouble, max, runs };
}
/** For the two Gemini commands. Their limits are fixed, so they take no --max. Only visitor.ts calls Sarvam and needs live mode. */
export const smallPlan = (args: string[], env: Record<string, string | undefined>, sarvam: boolean, troubles: readonly string[]) => {
  const odd = args.find((a) => /^--(max|runs|check)/.test(a));
  return odd ? `${odd.split("=")[0]} does not work here. The limits are fixed.` : plan(args, sarvam ? env : { SARVAM_MOCK: "0" }, troubles);
};
