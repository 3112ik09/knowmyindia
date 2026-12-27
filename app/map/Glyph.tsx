// A dome, a dancer and a drum: the small signs of the three worlds.
import type { World } from "@/lib/worlds";

const SIGN: Record<World, string> = {
  monuments: "M12 1.500v3M4.500 12.500C2 8 6 5 12 4.500C18 5 22 8 19.500 12.500zM4 12.500H20V22H15V18.500Q12 14.500 9 18.500V22H4z",
  dances: "M12 6.500a2.600 2.600 0 1 0-.1 0M7 1.500L8.500 7 11 9H13L15.500 7 17 1.500M9.500 9.500H14.500L14 13Q17 17 20.500 20Q12 24 3.500 20Q7 17 10 13z",
  music: "M4 6Q4 3 12 3T20 6Q20 9 12 9T4 6zM4 6L5.500 20Q12 23.500 18.500 20L20 6M8.500 9L10 21M15.500 9L14 21M10 6h4",
};
export default function Glyph({ world }: { world: World }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SIGN[world]} /></svg>;
}
