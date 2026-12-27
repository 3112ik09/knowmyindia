import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { kitFor } from "@/lib/content";
import { PLACES, shown } from "@/lib/places";
import { isMock, isOff } from "@/lib/sarvam";
import { chosenLanguage, type Search } from "@/lib/visitor";
import Doors from "./Doors";

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const l = await chosenLanguage(searchParams);
  if (!l) return {};
  const { app, worlds } = kitFor(l).words;
  return { title: `${worlds.title} | ${app.title}`, description: app.description };
}
export default async function Page({ searchParams }: { searchParams: Search }) {
  const language = await chosenLanguage(searchParams);
  if (!language) redirect("/");
  return <Doors kit={kitFor(language)} mock={isMock()} resting={isOff()} places={PLACES.filter((p) => shown(p, language)).map(({ id, world }) => ({ id, world }))} />;
}
