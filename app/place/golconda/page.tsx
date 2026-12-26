import type { Metadata } from "next";
import { signLine } from "@/lib/guide";
import { isMock } from "@/lib/sarvam";
import { findPlace, voiceOf } from "@/lib/places";
import { LINE_IDS, LINES, MESSENGER, type GolcondaLanguage, type LineId } from "@/lib/stories/golconda";
import type { SignedLine } from "@/lib/story";
import Play from "./Play";

export const metadata: Metadata = { title: "The fort that hears | Know My India", description: "Clap at Golconda and see the warning climb the hill." };
// Lines are signed with the live server's key, so this page must not be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  const place = findPlace("golconda")!;
  const lines = {} as Record<GolcondaLanguage, Record<LineId, SignedLine>>;
  for (const l of place.languages as GolcondaLanguage[]) {
    lines[l] = Object.fromEntries(LINE_IDS.map((id) =>
      [id, id === "messenger" ? signLine("messenger", LINES[id][l], l, MESSENGER[l]) : signLine("guide", LINES[id][l], l, voiceOf(place, l)!)],
    )) as Record<LineId, SignedLine>;
  }
  return <Play lines={lines} languages={place.languages as GolcondaLanguage[]} facts={place.facts} mock={isMock()} />;
}
