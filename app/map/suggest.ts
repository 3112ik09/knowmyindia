import { WORLDS, type World } from "@/lib/worlds";

type Open = { id: string; world: World };
/** What the guide suggests next: a place without a stamp, first in this world and then in the others. After the last one the visitor
 *  chooses ("where"), and only when every place has a stamp is it "all". `places`: only those the visitor can open. */
export function suggestion(places: Open[], stamps: string[], world: World, after: string | null, onlyHere = false): { id: string } | { say: "where" | "all" } {
  const from = WORLDS.indexOf(world), order = WORLDS.map((_, i) => WORLDS[(from + i) % WORLDS.length]).flatMap((w) => places.filter((p) => p.world === w));
  const left = order.filter((p) => !stamps.includes(p.id)), at = order.findIndex((p) => p.id === after);
  const next = left.find((p) => order.indexOf(p) > at && (!onlyHere || p.world === world));
  return next ? { id: next.id } : { say: left.length ? "where" : "all" };
}
