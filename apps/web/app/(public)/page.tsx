import type { Metadata } from "next";
import { LandingPage } from "./landing-page";

export const metadata: Metadata = {
  title: "Bridgr — The Product Launch Trustpad",
  description:
    "Launch skincare, health, and wellness products with AI-native market intelligence and real-time feedback from local creators. Build your creator career through contribution quality.",
  openGraph: {
    title: "Bridgr — The Product Launch Trustpad",
    description:
      "Launch skincare, health, and wellness products with AI-native market intelligence and real-time feedback from local creators.",
    type: "website",
    locale: "en_GB",
    siteName: "Bridgr",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bridgr — The Product Launch Trustpad",
    description:
      "AI-native market intelligence meets real-time creator feedback for product launches.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Bridgr",
  description:
    "Product launch trustpad. AI-native market intelligence and real-time creator feedback for skincare, health, and wellness brands.",
  url: "https://bridgr.co",
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage />
    </>
  );
}
