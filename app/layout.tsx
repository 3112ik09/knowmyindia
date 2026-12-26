import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anek_Bangla, Anek_Devanagari, Anek_Gujarati, Anek_Gurmukhi, Anek_Kannada, Anek_Latin, Anek_Malayalam, Anek_Odia, Anek_Tamil, Anek_Telugu } from "next/font/google";
import "./globals.css";
import "./guide/themes.css";
// One family, one font for each script. The browser loads only the scripts that are on the page.
const latin = Anek_Latin({ subsets: ["latin"], variable: "--latin", preload: false });
const devanagari = Anek_Devanagari({ subsets: ["devanagari"], variable: "--devanagari", preload: false });
const telugu = Anek_Telugu({ subsets: ["telugu"], variable: "--telugu", preload: false });
const tamil = Anek_Tamil({ subsets: ["tamil"], variable: "--tamil", preload: false });
const kannada = Anek_Kannada({ subsets: ["kannada"], variable: "--kannada", preload: false });
const odia = Anek_Odia({ subsets: ["oriya"], variable: "--odia", preload: false });
const bangla = Anek_Bangla({ subsets: ["bengali"], variable: "--bangla", preload: false });
const gujarati = Anek_Gujarati({ subsets: ["gujarati"], variable: "--gujarati", preload: false });
const gurmukhi = Anek_Gurmukhi({ subsets: ["gurmukhi"], variable: "--gurmukhi", preload: false });
const malayalam = Anek_Malayalam({ subsets: ["malayalam"], variable: "--malayalam", preload: false });
export const metadata: Metadata = { title: "Know My India", description: "Clap, whisper and play your way through India's monuments, with a guide who speaks your language." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#34102f" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={[latin, devanagari, tamil, telugu, kannada, odia, bangla, gujarati, gurmukhi, malayalam].map((f) => f.variable).join(" ")}><body>{children}</body></html>;
}
