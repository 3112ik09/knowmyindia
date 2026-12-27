import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { kitFor } from "@/lib/content";
import { PLACES, shown } from "@/lib/places";
import { isMock, isOff } from "@/lib/sarvam";
import { chosenLanguage, type Search } from "@/lib/visitor";
import { SOON, WORLDS, type World } from "@/lib/worlds";
import Ground from "./Ground";
import IndiaMap from "./IndiaMap";

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const l = await chosenLanguage(searchParams);
  return l ? { title: kitFor(l).words.app.title, description: kitFor(l).words.app.description } : {};
}
export default async function Page({ searchParams }: { searchParams: Search }) {
  const language = await chosenLanguage(searchParams);
  if (!language) redirect("/");
  const kit = kitFor(language), names = kit.words.places as Record<string, { name: string; do: string }>;
  const places = PLACES.filter((p) => shown(p, language)).map(({ id, world }) => ({ id, world, name: names[id].name, doThis: names[id].do }));
  // All three worlds come at once, so that changing between them needs nothing from the server.
  const drawn = Object.fromEntries(WORLDS.map((w) => [w, [...places.filter((p) => p.world === w).map((p) => p.id), ...SOON[w]]])) as Record<World, string[]>;
  return <IndiaMap kit={kit} mock={isMock()} resting={isOff()} places={places}><Ground north={kit.words.map.north} drawn={drawn} /></IndiaMap>;
}
