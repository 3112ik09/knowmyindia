// What the first screen needs for each guide. The page for a wrong address shows the same cards.
import { kitFor, languageOfTag, openLanguages, type StoryId } from "@/lib/content";
import { PLACES } from "@/lib/places";
import { headers } from "next/headers";
import type { Card } from "./Start";

export const guideCards = (): Card[] => openLanguages().map((l) => {
  const { guide, words, lines } = kitFor(l);
  return { language: l, tag: guide.tag, own: guide.own, name: guide.name, theme: guide.theme, title: words.app.title, start: words.start, hello: lines.hello };
});

/** The first of the browser's languages that has a guide, or English. `accept` is the Accept-Language header. */
export function firstTag(accept: string | null, tags: string[]) {
  const wanted = (accept ?? "").split(",").map((part) => {
    const [name, ...more] = part.trim().toLowerCase().split(";"), q = more.find((m) => m.trim().startsWith("q="));
    return { tag: name.split("-")[0], q: q ? Number(q.trim().slice(2)) || 0 : 1 };
  }).filter((w) => w.q > 0 && tags.includes(w.tag)).sort((a, b) => b.q - a.q);
  return wanted[0]?.tag ?? "en";
}
/** Read on the server, so the right line is in the first picture and nothing changes when the page wakes up. */
export const browserTag = async (cards: Card[]) => firstTag((await headers()).get("accept-language"), cards.map((c) => c.tag));
/** What the welcome calls the places it shows, for a screen reader. Its picture has six monuments, without the Taj Mahal. */
export const placeNames = (tag: string) => {
  const places = kitFor(languageOfTag(tag) ?? "en-IN").words.places;
  return Object.fromEntries(PLACES.filter((p) => p.ready && p.world === "monuments" && p.id !== "taj-mahal").map((p) => [p.id, places[p.id as StoryId].name]));
};
