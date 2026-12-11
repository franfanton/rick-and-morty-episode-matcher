import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="bg-header px-4 py-5">
          <h1 className="mx-auto max-w-7xl text-2xl font-bold text-text">
            Rick and Morty Episode Matcher
          </h1>
        </header>
        {children}
      </body>
    </html>
  );
}
