import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteDescription =
  "Discover original casino-inspired social games, immersive experiences and community features with free virtual credits that have no monetary value.";

export const metadata: Metadata = {
  applicationName: "VoltStake",

  title: {
    default: "VoltStake | Premium Social Gaming",
    template: "%s | VoltStake",
  },

  description: siteDescription,

  keywords: [
    "VoltStake",
    "social gaming",
    "social casino",
    "casino-inspired games",
    "virtual credits",
    "slots",
    "poker",
    "blackjack",
    "roulette",
  ],

  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "VoltStake",
    title: "VoltStake | Premium Social Gaming",
    description: siteDescription,
  },

  twitter: {
    card: "summary",
    title: "VoltStake | Premium Social Gaming",
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#080a0d",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}