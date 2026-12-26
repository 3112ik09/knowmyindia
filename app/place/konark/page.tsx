import type { Search } from "@/lib/visitor";
import { openPlace, titleOf } from "../visit/open";
import Play from "./Play";

type Props = { searchParams: Search };
export const generateMetadata = ({ searchParams }: Props) => titleOf("konark", searchParams);
export default async function Page({ searchParams }: Props) { return <Play {...await openPlace("konark", ["chariot", "wheels", "shadow"], searchParams)} />; }
