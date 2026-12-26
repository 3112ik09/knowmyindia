import { findPlace, languagesOf } from "@/lib/places";
import Talk from "./Talk";
export const dynamic = "force-dynamic";
export default function Page() { const place = findPlace("golconda")!; return <Talk place={{ id: place.id, languages: languagesOf(place) }} />; }
