// The public address, and the links people share. The browser uses this file too, so it knows no places.
export const ORIGIN = "https://knowmyindia-eight.vercel.app";
/** Opens a place with its guide ready: app/page.tsx sends the visitor on. */
export const shareLink = (tag: string, place: string) => `${ORIGIN}/?lang=${tag}&place=${place}`;
