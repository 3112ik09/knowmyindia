import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { kitFor } from "@/lib/content";
import { findPlace, mapsLink } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { chosenLanguage, type Search } from "@/lib/visitor";
import Play from "./Play";

/** The three facts on the last screen. */
const SHOWN = ["clap", "warning", "fall"];

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const l = await chosenLanguage(searchParams);
  return l ? { title: `${kitFor(l).words.golconda.ui.title} | ${kitFor(l).words.app.title}`, description: kitFor(l).words.golconda.ui.description } : {};
}
export default async function Page({ searchParams }: { searchParams: Search }) {
  const language = await chosenLanguage(searchParams);
  if (!language) redirect("/");
  const place = findPlace("golconda")!;
  return <Play kit={kitFor(language)} facts={place.facts.filter((f) => SHOWN.includes(f.id))} mapUrl={mapsLink(place)} mock={isMock()} />;
}
