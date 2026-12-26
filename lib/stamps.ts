// Finished places, saved in this browser only.
const KEY = "kmi-stamps";
export function readStamps(): string[] {
  try {
    const x = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(x) ? x.filter((s) => typeof s === "string") : [];
  } catch { return []; }
}
export function addStamp(place: string) {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...readStamps(), place])])); } catch { /* Private windows may refuse. The visit still works. */ }
}
