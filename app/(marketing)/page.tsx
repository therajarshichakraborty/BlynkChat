import type { Metadata } from "next";
import { AboutSection } from "@/components/landing/about-section";
import { CraftSection } from "@/components/landing/craft-section";
import { CtaSection } from "@/components/landing/cta-section";
import { EngineeringSection } from "@/components/landing/engineering-section";
import { FaqSection } from "@/components/landing/faq-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { Hero } from "@/components/landing/hero";
import { PointerSpotlight } from "@/components/landing/pointer-spotlight";
import { StoriesSection } from "@/components/landing/stories-section";
import { siteDescription } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "BlynkChat · Conversations at the speed of thought" },
  description: siteDescription,
};

export default function LandingPage() {
  return (
    <main id="main" className="flex-1">
      <PointerSpotlight />
      <Hero />
      <FeaturesSection />
      <StoriesSection />
      <CraftSection />
      <EngineeringSection />
      <AboutSection />
      <FaqSection />
      <CtaSection />
    </main>
  );
}
