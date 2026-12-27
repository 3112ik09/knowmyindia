import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { kitFor, languageOfTag } from "@/lib/content";
import { findPlace, placeInLink } from "@/lib/places";
import { pathOf } from "@/lib/worlds";
import { chosenLanguage, type Search } from "@/lib/visitor";
import { browserTag, guideCards, placeNames } from "./start/cards";
import Start from "./start/Start";

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const l = await chosenLanguage(searchParams);
  return l ? { title: kitFor(l).words.app.title, description: kitFor(l).words.app.description } : {};
}
/** Choose your guide. With ?lang=hi, or when the browser remembers, that guide is ready.
 *  A shared link names a place too. With a language it opens that place. Without one, the visitor picks a guide first and then goes there. */
export default async function Home({ searchParams }: { searchParams: Search }) {
  const { lang, place } = await searchParams, to = placeInLink(place), path = to && pathOf(findPlace(to)!);
  if (path && languageOfTag(lang)) redirect(`${path}?lang=${lang}`);
  const cards = guideCards(), first = await browserTag(cards);
  // Only the plain address opens with the welcome. A link that names a language or a place is already on its way.
  return <Start cards={cards} first={first} welcome={to || languageOfTag(lang) ? undefined : placeNames(first)} ready={(await chosenLanguage(searchParams)) ?? null} path={path} />;
}
