import { existsSync, readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";
import { languageOfTag, openLanguages } from "@/lib/content";
import { GUIDES } from "@/lib/guides";
import { ORIGIN, shareLink } from "@/lib/links";
import { placeInLink, PLACES, shown } from "@/lib/places";
import { pathOf } from "@/lib/worlds";
import Home from "@/app/page";
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error(`to ${to}`); } }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("@/app/start/Start", () => ({ default: () => null }));
type Address = Record<string, string | string[]>;
const visit = (search: Address) => Home({ searchParams: Promise.resolve(search) });

test("every shared link opens its place, with its guide", async () => {
  for (const l of openLanguages()) for (const p of PLACES.filter((p) => shown(p, l))) {
    const link = new URL(shareLink(GUIDES[l]!.tag, p.id)), search = Object.fromEntries(link.searchParams);
    expect(link.origin).toBe(ORIGIN); expect(languageOfTag(search.lang)).toBe(l);
    await expect(visit(search)).rejects.toThrow(`to ${pathOf(p)}?lang=${GUIDES[l]!.tag}`);
  }
});
test("a link with no open language keeps the place for after the visitor picks a guide", async () => {
  const none: Address[] = [{ place: "konark" }, { place: "konark", lang: "fr" }, { place: "konark", lang: ["hi", "ta"] }];
  for (const search of none) expect((await visit(search)).props).toMatchObject({ path: "/place/konark", ready: null });
});
test("on the public site, a place that is not finished cannot be reached", () => {
  const soon = PLACES.filter((p) => !p.ready);
  for (const p of soon) expect(placeInLink(p.id)).toBe(p.id);
  vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("VERCEL_ENV", "production");
  for (const p of soon) { expect(placeInLink(p.id)).toBeUndefined(); expect(shown(p, "hi-IN")).toBe(false); }
  expect(placeInLink("konark")).toBe("konark");
  vi.unstubAllEnvs();
});
test("a link can only lead to our own places", async () => {
  for (const x of ["atlantis", "", "//evil.example", "../talk", "Konark", ["konark"], undefined, "constructor"]) expect(placeInLink(x)).toBeUndefined();
  expect((await visit({ lang: "hi", place: "//evil.example" })).props).toMatchObject({ path: undefined, ready: "hi-IN" });
});
test("only the plain address opens with the welcome, and it names the six places in its picture", async () => {
  const names = (await visit({})).props.welcome as Record<string, string>;
  expect(Object.keys(names).sort()).toEqual(["daulatabad", "gol-gumbaz", "golconda", "hampi", "hawa-mahal", "konark"]);
  for (const name of Object.values(names)) expect(name).toBeTruthy();
  expect((await visit({ guides: "" })).props.welcome).toBeDefined(); // the guides after the button: Back still leads to the welcome
  for (const l of openLanguages()) expect((await visit({ lang: GUIDES[l]!.tag })).props.welcome).toBeUndefined();
  for (const p of PLACES.filter((p) => p.ready)) expect((await visit({ place: p.id })).props.welcome).toBeUndefined();
  // a language or a place that we do not have is an ordinary visit
  for (const search of [{ lang: "fr" }, { place: "atlantis" }] as Address[]) expect((await visit(search)).props.welcome).toBeDefined();
});
test("the preview picture is there, in the right size, and small enough for every app", () => {
  expect(existsSync("public/preview.png")).toBe(true);
  const png = readFileSync("public/preview.png");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  expect(png.length).toBeLessThan(300_000);
});
