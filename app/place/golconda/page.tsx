import type { Search } from "@/lib/visitor";
import { openPlace, titleOf } from "../visit/open";
import Play from "./Play";

type Props = { searchParams: Search };
export const generateMetadata = ({ searchParams }: Props) => titleOf("golconda", searchParams);
export default async function Page({ searchParams }: Props) { return <Play {...await openPlace("golconda", ["clap", "warning", "fall"], searchParams)} />; }
