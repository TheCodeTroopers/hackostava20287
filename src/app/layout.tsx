import type { Metadata, Viewport } from "next";
import {
  Berkshire_Swash,
  Almendra,
  Nunito_Sans,
  Kaushan_Script,
} from "next/font/google";
import "./globals.css";
import { EVENT_CONFIG } from "@/lib/eventConfig";

const berkshireSwash = Berkshire_Swash({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-berkshire",
  display: "swap",
});

const almendra = Almendra({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-almendra",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const kaushanScript = Kaushan_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-brush",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3B1010",
};

export const metadata: Metadata = {
  title: "Hackotsava 2027 — A National Level Hackathon | SMVITM, Udupi",
  description:
    "You are cordially invited to Hackotsava 2027 (Jan 22 – 24, 2027) at SMVITM, Udupi. Build • Solve • Innovate for Real Impact across WeatherGPT, Rural Market Intelligence, and Opportunity Aggregation.",
  metadataBase: new URL(EVENT_CONFIG.siteUrl),
  openGraph: {
    title: "Hackotsava 2027 — A National Level Hackathon",
    description:
      "Jan 22 – 24, 2027 · SMVITM, Udupi. Unseal your invitation to Coastal Karnataka's flagship national hackathon.",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/assets/hero-backdrop.jpg",
        width: 1408,
        height: 768,
        alt: "Hackotsava 2027 Coastal Karnataka illustrated hero banner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hackotsava 2027 — SMVITM, Udupi",
    description: "Build • Solve • Innovate for Real Impact · Jan 22 – 24, 2027",
    images: ["/assets/hero-backdrop.jpg"],
  },
  icons: {
    icon: "/assets/logo.png",
    apple: "/assets/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${berkshireSwash.variable} ${almendra.variable} ${nunitoSans.variable} ${kaushanScript.variable}`}
    >
      <body className="font-sans antialiased text-[#36120E] bg-[#3B1010] selection:bg-[#DEA975]/45 selection:text-[#3B1010]">
        {children}
      </body>
    </html>
  );
}
