// The three worlds a visitor can walk into. The browser uses this file too, so it knows only names and addresses.
export const WORLDS = ["monuments", "dances", "music"] as const;
export type World = (typeof WORLDS)[number];

const FOLDER: Record<World, string> = { monuments: "place", dances: "dance", music: "music" };
/** The address of a monument, a dance or an instrument. */
export const pathOf = (p: { id: string; world: World }) => `/${FOLDER[p.world]}/${p.id}`;
export const mapPath = (tag: string, world: World = "monuments") => `/map?lang=${tag}${world === "monuments" ? "" : `&world=${world}`}`;
export const worldIn = (x: unknown): World => WORLDS.find((w) => w === x) ?? "monuments";

/** Named on the map as "coming soon". They cannot be opened. Their names are in content/, under worlds.soon. */
export const SOON = { monuments: [], dances: ["bhangra", "bihu", "bharatanatyam"], music: ["ektara", "bansuri", "sitar"] } as const satisfies Record<World, readonly string[]>;
