import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `${site.brand} — Auto Parts Exporter`,
  description: "OE search, vehicle fitment and animated installation tutorials. Europe, USA, Southeast Asia, Middle East.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
