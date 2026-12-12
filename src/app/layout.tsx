import type { Metadata } from "next";
import { Geist, Luckiest_Guy } from "next/font/google";

import "./globals.css";
import { PageStarfield } from "./PageStarfield";
import { SiteHeader } from "./SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const luckiestGuy = Luckiest_Guy({
  weight: "400",
  variable: "--font-luckiest-guy",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rick and Morty Episode Matcher",
  description:
    "Pick two Rick and Morty characters and compare their episodes: the ones only each of them appears in, and the ones they share.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${luckiestGuy.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PageStarfield />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
