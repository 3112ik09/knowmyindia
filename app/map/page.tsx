import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { kitFor } from "@/lib/content";
import { PLACES, shown } from "@/lib/places";
import { isMock, isOff } from "@/lib/sarvam";
import { chosenLanguage, type Search } from "@/lib/visitor";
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
  const places = PLACES.filter((p) => p.world === "monuments" && shown(p, language));
  return <IndiaMap kit={kit} mock={isMock()} resting={isOff()} places={places.map(({ id }) => ({ id, name: names[id].name, doThis: names[id].do }))}><Ground north={kit.words.map.north} places={places.map((p) => p.id)} /></IndiaMap>;
}
