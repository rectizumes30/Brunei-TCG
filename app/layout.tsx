import { PlatformGuideFooter } from "@/components/PlatformGuideFooter";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = { themeColor: "#09090b", colorScheme: "dark" };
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
  icons: { icon: '/icon.png?v=6', apple: '/icon.png?v=6' },
  metadataBase: new URL('https://bnfootycards.vercel.app'),
  title: "Brunei Football TCG",
  description: "Buy, sell & trade football cards in Brunei — Topps, Panini, Match Attax & local meetups.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}<PlatformGuideFooter /></body>
    </html>
  );
}
