import type { Metadata } from "next";
import { Geist, Geist_Mono, Luckiest_Guy } from "next/font/google";

import "./globals.css";
import { PAGE_CONTAINER_CLASS } from "./pageContainer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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
      className={`${geistSans.variable} ${geistMono.variable} ${luckiestGuy.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="bg-header py-6">
          <div className={PAGE_CONTAINER_CLASS}>
            <h1 className="font-display text-3xl tracking-wide text-accent-rick text-shadow-lg text-shadow-primary/60 md:text-5xl">
              Rick and Morty Episode Matcher
            </h1>
            <p className="mt-1 text-text">
              Compare the episodes of any two characters.
            </p>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
