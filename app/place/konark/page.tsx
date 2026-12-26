import type { Metadata } from "next";
import { signLines } from "@/lib/lines";
import { findPlace, mapsLink, voiceOf } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { LINES, type KonarkLanguage } from "@/lib/stories/konark";
import Play from "./Play";

export const metadata: Metadata = { title: "The wheel that tells time | Know My India", description: "Move the sun at Konark and read the time from a stone wheel." };
// Lines are signed with the live server's key, so this page must not be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  const place = findPlace("konark")!, languages = place.languages as KonarkLanguage[];
  const lines = signLines(languages, LINES, (_, l) => ({ who: "guide", speaker: voiceOf(place, l)! }));
  return <Play lines={lines} languages={languages} facts={place.facts} mapUrl={mapsLink(place)} mock={isMock()} />;
}
