"use client";
// The cards at a wrong address. Next gives a not-found page no search, so the language in the address is read here.
import { useSearchParams } from "next/navigation";
import type { Language } from "@/lib/languages";
import Start, { type Card } from "./Start";

export default function Lost({ cards, remembered, first }: { cards: Card[]; remembered: Language | null; first: string }) {
  const tag = useSearchParams().get("lang");
  return <Start cards={cards} ready={cards.find((c) => c.tag === tag)?.language ?? remembered} first={first} />;
}
