import type { Search } from "@/lib/visitor";
import { openPlace, titleOf } from "../../place/visit/open";
import Play from "./Play";

type Props = { searchParams: Search };
export const generateMetadata = ({ searchParams }: Props) => titleOf("ektara", searchParams);
export default async function Page({ searchParams }: Props) { return <Play {...await openPlace("ektara", ["string", "bauls", "squeeze"], searchParams)} />; }
