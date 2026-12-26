// What the first screen needs for each guide. The page for a wrong address shows the same cards.
import { kitFor, openLanguages } from "@/lib/content";
import type { Card } from "./Start";

export const guideCards = (): Card[] => openLanguages().map((l) => {
  const { guide, words, lines } = kitFor(l);
  return { language: l, tag: guide.tag, own: guide.own, name: guide.name, theme: guide.theme, title: words.app.title, start: words.start, hello: lines.hello };
});
