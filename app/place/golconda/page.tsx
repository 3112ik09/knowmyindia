import type { Metadata } from "next";
import { signLines } from "@/lib/lines";
import { findPlace, mapsLink, voiceOf } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { LINES, MESSENGER, type GolcondaLanguage } from "@/lib/stories/golconda";
import Play from "./Play";

export const metadata: Metadata = { title: "The fort that hears | Know My India", description: "Clap at Golconda and see the warning climb the hill." };
// Lines are signed with the live server's key, so this page must not be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  const place = findPlace("golconda")!, languages = place.languages as GolcondaLanguage[];
  const lines = signLines(languages, LINES, (id, l) => id === "messenger" ? { who: "messenger", speaker: MESSENGER[l] } : { who: "guide", speaker: voiceOf(place, l)! });
  return <Play lines={lines} languages={languages} facts={place.facts} mapUrl={mapsLink(place)} mock={isMock()} />;
}
