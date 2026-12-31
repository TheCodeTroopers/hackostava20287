import type { Metadata, Viewport } from "next";
import {
  Berkshire_Swash,
  Almendra,
  Nunito_Sans,
  Kaushan_Script,
} from "next/font/google";
import "./globals.css";
import { EVENT_CONFIG, FAQS } from "@/lib/eventConfig";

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
  viewportFit: "cover",
  themeColor: "#3B1010",
};

export const metadata: Metadata = {
  title: {
    default: "Hackotsava 2027 — National Level Hackathon | SMVITM, Udupi",
    template: "%s | Hackotsava 2027",
  },
  description:
    "Hackotsava 2027 is a national-level student hackathon hosted by Shri Madhwa Vadiraja Institute of Technology & Management (SMVITM), Bantakal, Udupi, Karnataka. Imagine • Create • Celebrate — Coming Soon.",
  applicationName: "Hackotsava 2027",
  keywords: [
    "Hackotsava 2027",
    "Hackotsava",
    "Hackothsava 2027",
    "Hackothsava",
    "Hackotsava SMVITM",
    "SMVITM Hackathon",
    "SMVITM Udupi",
    "National Level Hackathon Karnataka",
    "National Hackathon India 2027",
    "Hackathon in Udupi",
    "Coastal Karnataka Hackathon",
    "Bantakal Hackathon",
    "Shri Madhwa Vadiraja Institute of Technology and Management",
    "Student Hackathon India",
    "Coding Competition Karnataka",
  ],
  authors: [{ name: "SMVITM, Udupi", url: EVENT_CONFIG.siteUrl }],
  creator: "Hackotsava 2027 — SMVITM, Udupi",
  publisher: "Shri Madhwa Vadiraja Institute of Technology & Management",
  category: "technology",
  metadataBase: new URL(EVENT_CONFIG.siteUrl),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  openGraph: {
    title: "Hackotsava 2027 — National Level Hackathon | SMVITM, Udupi",
    description:
      "Unseal your invitation to Hackotsava 2027, Coastal Karnataka's flagship national-level student hackathon at SMVITM, Udupi. Imagine • Create • Celebrate.",
    url: EVENT_CONFIG.siteUrl,
    siteName: "Hackotsava 2027",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/assets/hero-backdrop.jpg",
        width: 1408,
        height: 768,
        alt: "Hackotsava 2027 — National Level Hackathon at SMVITM, Udupi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hackotsava 2027 — National Level Hackathon | SMVITM, Udupi",
    description:
      "Imagine • Create • Celebrate — Coming soon at SMVITM, Bantakal, Udupi, Karnataka.",
    images: ["/assets/hero-backdrop.jpg"],
  },
  icons: {
    icon: [
      { url: "/assets/logo.png", type: "image/png" },
    ],
    shortcut: "/assets/logo.png",
    apple: "/assets/logo.png",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${EVENT_CONFIG.siteUrl}/#website`,
      url: EVENT_CONFIG.siteUrl,
      name: "Hackotsava 2027",
      alternateName: [
        "Hackothsava 2027",
        "Hackotsava SMVITM",
        "Hackotsava",
        "Hackothsava",
      ],
      description:
        "Official website of Hackotsava 2027 — A National Level Hackathon hosted by SMVITM, Bantakal, Udupi, Karnataka.",
      inLanguage: "en-IN",
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${EVENT_CONFIG.siteUrl}/#host`,
      name: "Shri Madhwa Vadiraja Institute of Technology & Management (SMVITM), Udupi",
      alternateName: "SMVITM, Udupi",
      url: EVENT_CONFIG.siteUrl,
      logo: `${EVENT_CONFIG.siteUrl}/assets/logo.png`,
      email: EVENT_CONFIG.contactEmail,
      telephone: EVENT_CONFIG.contactPhone,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Vishwothama Nagar, Bantakal",
        addressLocality: "Udupi",
        addressRegion: "Karnataka",
        postalCode: "574115",
        addressCountry: "IN",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${EVENT_CONFIG.siteUrl}/#faq`,
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
