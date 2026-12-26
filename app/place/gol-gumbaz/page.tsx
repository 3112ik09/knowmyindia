import type { Metadata } from "next";
import { signLines } from "@/lib/lines";
import { findPlace, mapsLink, voiceOf } from "@/lib/places";
import { isMock } from "@/lib/sarvam";
import { LINES, FRIEND, type GumbazLanguage } from "@/lib/stories/gol-gumbaz";
import Play from "./Play";

export const metadata: Metadata = { title: "The wall that whispers | Know My India", description: "Whisper at Gol Gumbaz and hear it run along the wall." };
// Lines are signed with the live server's key, so this page must not be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  const place = findPlace("gol-gumbaz")!, languages = place.languages as GumbazLanguage[];
  const lines = signLines(languages, LINES, (id, l) => id === "heard" ? { who: "friend", speaker: FRIEND[l] } : { who: "guide", speaker: voiceOf(place, l)! });
  return <Play lines={lines} languages={languages} facts={place.facts} mapUrl={mapsLink(place)} mock={isMock()} />;
}
