import type { Metadata } from "next";
import { kitFor, openLanguages } from "@/lib/content";
import { chosenLanguage, type Search } from "@/lib/visitor";
import Start from "./start/Start";

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const l = await chosenLanguage(searchParams);
  return l ? { title: kitFor(l).words.app.title, description: kitFor(l).words.app.description } : {};
}
/** Choose your guide. With ?lang=hi, or when the browser remembers, that guide is ready. */
export default async function Home({ searchParams }: { searchParams: Search }) {
  const cards = openLanguages().map((l) => {
    const { guide, words, lines } = kitFor(l);
    return { language: l, tag: guide.tag, own: guide.own, name: guide.name, theme: guide.theme, title: words.app.title, start: words.start, hello: lines.hello };
  });
  return <Start cards={cards} ready={(await chosenLanguage(searchParams)) ?? null} />;
}
