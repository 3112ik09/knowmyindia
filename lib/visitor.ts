// Which guide the visitor chose. The address says it (?lang=hi). If not, the browser remembers. If storage is blocked, the address is enough.
import { cookies } from "next/headers";
import { languageOfTag } from "./content";

export const COOKIE = "kmi-guide";
export type Search = Promise<Record<string, string | string[] | undefined>>;
export const chosenLanguage = async (search: Search) => languageOfTag((await search).lang) ?? languageOfTag((await cookies()).get(COOKIE)?.value);
