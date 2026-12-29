import type { Metadata } from "next";
import { Geist, Lilita_One, Luckiest_Guy } from "next/font/google";
import { cookies } from "next/headers";

import { THEME_COOKIE_NAME } from "@/config/constants";
import { parseThemePreference } from "@/features/theme/lib/themePreference";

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

const lilitaOne = Lilita_One({
  weight: "400",
  variable: "--font-lilita-one",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rick and Morty Episode Matcher",
  description:
    "Pick two Rick and Morty characters and compare their episodes: the ones only each of them appears in, and the ones they share.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const themePreference = parseThemePreference(
    cookieStore.get(THEME_COOKIE_NAME)?.value,
  );

  return (
    <html
      lang="en"
      data-theme={themePreference === "system" ? undefined : themePreference}
      className={`${geistSans.variable} ${luckiestGuy.variable} ${lilitaOne.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PageStarfield />
        <SiteHeader themePreference={themePreference} />
        {children}
      </body>
    </html>
  );
}
