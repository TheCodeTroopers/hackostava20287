import type { Metadata } from "next";
import { BuilderIdStudio } from "@/components/BuilderIdStudio";

export const metadata: Metadata = {
  title: "Builder ID Studio — Create Your Hackotsava 2027 3D Badge",
  description:
    "Create your personalized Hackotsava 2027 Builder ID card with an interactive 3D lanyard, 4 coastal themes, scannable QR code, animated GIF export, and LinkedIn sharing.",
  alternates: {
    canonical: "/id-card",
  },
  openGraph: {
    title: "Hackotsava 2027 — Builder ID Studio",
    description:
      "Design your personalized 3D Hackotsava 2027 badge, download it as PNG or animated GIF, and share on LinkedIn!",
    url: "/id-card",
    images: ["/assets/hero-backdrop.jpg"],
  },
};

export default function IdCardPage() {
  return <BuilderIdStudio />;
}
