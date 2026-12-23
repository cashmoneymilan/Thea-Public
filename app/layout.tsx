import type { Metadata } from "next";
import "@fontsource/eb-garamond/latin-400.css";
import "@fontsource/eb-garamond/latin-400-italic.css";
import "@fontsource/eb-garamond/latin-500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thea · Five boards",
  description: "Plan a wardrobe, furnish an apartment or choose a gift. Only the things you commit to count against your budget.",
  icons: { icon: "/thea-icon-v2.svg" }
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="en" style={{"--font-eb-garamond": '"EB Garamond", serif'} as React.CSSProperties}>
    <body className="font-serif">{children}</body>
  </html>
}
