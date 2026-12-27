// Lets Node run our TypeScript files as they are: "@/lib/x" and "./x" without an ending, a folder with an index, and JSON. Import this first.
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
registerHooks({
  resolve(name, context, next) {
    const ours = name.startsWith("@/") || (name.startsWith(".") && context.parentURL?.startsWith(root.href) && !context.parentURL.includes("/node_modules/"));
    if (!ours) return next(name, context);
    const path = fileURLToPath(name.startsWith("@/") ? new URL(name.slice(2), root) : new URL(name, context.parentURL));
    const file = [`${path}.ts`, `${path}/index.ts`].find((f) => existsSync(f)) ?? path;
    return next(pathToFileURL(file).href, context);
  },
  load(url, context, next) {
    if (!url.startsWith(root.href) || url.includes("/node_modules/")) return next(url, context);
    if (url.endsWith(".ts")) return next(url, { ...context, format: "module-typescript" });
    if (!url.endsWith(".json")) return next(url, context);
    return { format: "module", shortCircuit: true, source: `export default ${readFileSync(fileURLToPath(url), "utf8")}` };
  },
});
