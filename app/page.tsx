import type { Metadata } from "next";
import { kitFor } from "@/lib/content";
import { chosenLanguage, type Search } from "@/lib/visitor";
import { guideCards } from "./start/cards";
import Start from "./start/Start";

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const l = await chosenLanguage(searchParams);
  return l ? { title: kitFor(l).words.app.title, description: kitFor(l).words.app.description } : {};
}
/** Choose your guide. With ?lang=hi, or when the browser remembers, that guide is ready. */
export default async function Home({ searchParams }: { searchParams: Search }) {
  return <Start cards={guideCards()} ready={(await chosenLanguage(searchParams)) ?? null} />;
}
