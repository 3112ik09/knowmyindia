import { PLACES } from "@/lib/places";
import Ground from "./map/Ground";
import IndiaMap from "./map/IndiaMap";

export default function Home() {
  return (
    <IndiaMap places={PLACES.map(({ id, name, doThis, ready }) => ({ id, name, doThis, ready }))}>
      <Ground />
    </IndiaMap>
  );
}
