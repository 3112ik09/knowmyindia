import { chosenLanguage } from "@/lib/visitor";
import { guideCards } from "./start/cards";
import Lost from "./start/Lost";

/** A wrong address shows the first screen, with the visitor's guide ready to go to the map. So it needs no words of its own. */
export default async function NotFound() {
  return <Lost cards={guideCards()} remembered={(await chosenLanguage(Promise.resolve({}))) ?? null} />;
}
