import type { Metadata } from "next";
import { signLines } from "@/lib/lines";
import { findPlace, mapsLink, voiceOf } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { LINES, type HawaLanguage } from "@/lib/stories/hawa-mahal";
import Play from "./Play";

export const metadata: Metadata = { title: "The palace of winds | Know My India", description: "Cool a hot room at Hawa Mahal without being seen from the street." };
// Lines are signed with the live server's key, so this page must not be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  const place = findPlace("hawa-mahal")!, languages = place.languages as HawaLanguage[];
  const lines = signLines(languages, LINES, (_, l) => ({ who: "guide", speaker: voiceOf(place, l)! }));
  return <Play lines={lines} languages={languages} facts={place.facts} mapUrl={mapsLink(place)} mock={isMock()} />;
}
