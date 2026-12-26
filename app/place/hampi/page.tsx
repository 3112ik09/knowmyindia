import type { Metadata } from "next";
import { signLines } from "@/lib/lines";
import { findPlace, mapsLink, voiceOf } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { LINES, type HampiLanguage } from "@/lib/stories/hampi";
import Play from "./Play";

export const metadata: Metadata = { title: "The stones that sing | Know My India", description: "Copy a tune on the stone columns of the Vitthala Temple in Hampi." };
// Lines are signed with the live server's key, so this page must not be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  const place = findPlace("hampi")!, languages = place.languages as HampiLanguage[];
  const lines = signLines(languages, LINES, (_, l) => ({ who: "guide", speaker: voiceOf(place, l)! }));
  return <Play lines={lines} languages={languages} facts={place.facts} mapUrl={mapsLink(place)} mock={isMock()} />;
}
