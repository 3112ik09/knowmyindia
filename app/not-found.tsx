import { chosenLanguage } from "@/lib/visitor";
import { browserTag, guideCards } from "./start/cards";
import Lost from "./start/Lost";

/** A wrong address shows the first screen, with the visitor's guide ready to go to the map. So it needs no words of its own. */
export default async function NotFound() {
  const cards = guideCards();
  return <Lost cards={cards} first={await browserTag(cards)} remembered={(await chosenLanguage(Promise.resolve({}))) ?? null} />;
}
