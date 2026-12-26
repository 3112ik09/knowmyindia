import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata: Metadata = { title: "Know My India", description: "India's monuments do things. Try them." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e5432d" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
