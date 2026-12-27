// What the server gets ready for a visit in the visitor's own language. Used by every place's page.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { kitFor, type StoryId } from "@/lib/content";
import { findPlace, mapsLink, shown as open } from "@/lib/places";
import { isMock, isOff } from "@/lib/sarvam";
import { mapPath } from "@/lib/worlds";
import { chosenLanguage, type Search } from "@/lib/visitor";

export async function titleOf(id: StoryId, search: Search): Promise<Metadata> {
  const l = await chosenLanguage(search);
  if (!l || !open(findPlace(id)!, l)) return {};
  const { words } = kitFor(l), ui = words[id].ui;
  const about = { title: `${ui.title} | ${words.app.title}`, description: ui.description };
  // The preview picture and its question are about Hawa Mahal, so the other places show their own words when a link is posted.
  return id === "hawa-mahal" ? about : { ...about, openGraph: about, twitter: { card: "summary", ...about } };
}
/** `shown`: the three facts on the last screen. `kit.off`: live calls are switched off, so the page offers only what works without them. */
export async function openPlace(id: StoryId, shown: string[], search: Search) {
  const language = await chosenLanguage(search), place = findPlace(id)!;
  if (!language) redirect(`/?place=${id}`);
  if (!open(place, language)) redirect(mapPath(kitFor(language).guide.tag, place.world));
  const kit = kitFor(language), words = kit.words[id].facts as Record<string, string>;
  return { kit: { ...kit, off: isOff() }, facts: place.facts.filter((f) => shown.includes(f.id)).map((f) => ({ ...f, local: words[f.id] })), mapUrl: mapsLink(place), world: place.world, mock: isMock() };
}
export type Opened = Awaited<ReturnType<typeof openPlace>>;
