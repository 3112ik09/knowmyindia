// What the command was asked to do, and when it must say no. Kept apart from run.ts so that it can be tested.
import { TROUBLES, type Trouble } from "./fake";
import { MAX_CALLS } from "./measure";

export type Plan = { check: boolean; dry: boolean; trouble: Trouble; max: number };
/** Returns the reason when it will not start. It looks at no key: run.ts does that, after this. */
export function plan(args: string[], env: Record<string, string | undefined>): Plan | string {
  const has = (f: string) => args.includes(f), value = (f: string) => args.find((a) => a.startsWith(`${f}=`))?.slice(f.length + 1);
  const odd = args.find((a) => !["--dry", "--check", "--yes-spend-credit"].includes(a) && !/^--(max|fake)=/.test(a));
  if (odd) return `I do not know the option ${odd}.`;
  const max = Number(value("--max") ?? MAX_CALLS), trouble = (value("--fake") ?? "none") as Trouble, dry = has("--dry"), check = has("--check");
  if (!Number.isInteger(max) || max < 1 || max > MAX_CALLS) return `--max must be a whole number from 1 to ${MAX_CALLS}.`;
  if (!TROUBLES.includes(trouble)) return `--fake must be one of: ${TROUBLES.join(", ")}.`;
  if (dry && has("--yes-spend-credit")) return "Choose one: --dry or --yes-spend-credit.";
  if (value("--fake") && !dry) return "--fake works only with --dry.";
  if (!dry && !check) {
    if (!has("--yes-spend-credit")) return "This makes real Sarvam calls and spends credit. Add --yes-spend-credit, or use --dry for a pretend run.";
    if (env.SARVAM_MOCK !== "0") return "Live mode is off. Start the command with SARVAM_MOCK=0.";
  }
  return { check, dry, trouble, max };
}
