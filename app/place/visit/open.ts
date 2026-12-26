// What the server gets ready for a visit in the visitor's own language. Used by every place's page.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { kitFor, type StoryId } from "@/lib/content";
import { findPlace, mapsLink } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { chosenLanguage, type Search } from "@/lib/visitor";

export async function titleOf(id: StoryId, search: Search): Promise<Metadata> {
  const l = await chosenLanguage(search);
  if (!l) return {};
  const { words } = kitFor(l), ui = words[id].ui;
  return { title: `${ui.title} | ${words.app.title}`, description: ui.description };
}
/** `shown`: the three facts on the last screen. */
export async function openPlace(id: StoryId, shown: string[], search: Search) {
  const language = await chosenLanguage(search);
  if (!language) redirect("/");
  const kit = kitFor(language), place = findPlace(id)!, words = kit.words[id].facts as Record<string, string>;
  return { kit, facts: place.facts.filter((f) => shown.includes(f.id)).map((f) => ({ ...f, local: words[f.id] })), mapUrl: mapsLink(place), mock: isMock() };
}
export type Opened = Awaited<ReturnType<typeof openPlace>>;
