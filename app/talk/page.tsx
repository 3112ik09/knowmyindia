import { openLanguages } from "@/lib/content";
import Talk from "./Talk";
export const dynamic = "force-dynamic";
export default function Page() { return <Talk place={{ id: "golconda", languages: openLanguages() }} />; }
