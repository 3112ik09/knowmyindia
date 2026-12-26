import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Baloo_Bhaina_2, Baloo_Tamma_2, Baloo_Tammudu_2, Mukta, Yatra_One } from "next/font/google";
import "./globals.css";
const mukta = Mukta({ subsets: ["latin", "devanagari"], weight: ["500", "700"], variable: "--mukta" });
const yatra = Yatra_One({ subsets: ["latin", "devanagari"], weight: "400", variable: "--yatra" });
const telugu = Baloo_Tammudu_2({ subsets: ["telugu"], weight: ["500", "700"], variable: "--telugu", preload: false });
const kannada = Baloo_Tamma_2({ subsets: ["kannada"], weight: ["500", "700"], variable: "--kannada", preload: false });
const odia = Baloo_Bhaina_2({ subsets: ["oriya"], weight: ["500", "700"], variable: "--odia", preload: false });
export const metadata: Metadata = { title: "Know My India", description: "India's monuments do things. Try them." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e5432d" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${mukta.variable} ${yatra.variable} ${telugu.variable} ${kannada.variable} ${odia.variable}`}><body>{children}</body></html>;
}
