import type { Metadata } from "next";
import { signLines } from "@/lib/lines";
import { findPlace, mapsLink, voiceOf } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { LINES, type DaulatabadLanguage } from "@/lib/stories/daulatabad";
import Play from "./Play";

export const metadata: Metadata = { title: "The way in the dark | Know My India", description: "Find your way through the dark passage at Daulatabad Fort by saying left or right." };
// Lines are signed with the live server's key, so this page must not be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  const place = findPlace("daulatabad")!, languages = place.languages as DaulatabadLanguage[];
  const lines = signLines(languages, LINES, (_, l) => ({ who: "guide", speaker: voiceOf(place, l)! }));
  return <Play lines={lines} languages={languages} facts={place.facts} mapUrl={mapsLink(place)} mock={isMock()} />;
}
