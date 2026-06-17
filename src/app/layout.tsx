import type { Metadata } from "next";
import { Anybody, Hanken_Grotesk, JetBrains_Mono, Orbitron } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import { CustomCursor } from "@/components/CustomCursor";
import "./globals.css";

const displayFont = Anybody({
  weight: ["700", "800", "900"],
  variable: "--font-display-cyber",
  subsets: ["latin"],
});

const bodyFont = Hanken_Grotesk({
  weight: ["400", "700"],
  variable: "--font-body-cyber",
  subsets: ["latin"],
});

const monoFont = JetBrains_Mono({
  weight: "500",
  variable: "--font-mono-cyber",
  subsets: ["latin"],
});

const orbitronFont = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "Satyam Rathore | Cyberpunk Design Portfolio",
  description:
    "A dark, high-contrast personal portfolio inspired by neon-lit dystopian cities, hacker terminals, and sci-fi UI aesthetics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body
        className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable} ${orbitronFont.variable}`}
        suppressHydrationWarning
      >
        <SmoothScroll />
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
