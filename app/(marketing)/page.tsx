import type { Metadata } from "next";
import { LandingNavbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Problem } from "@/components/landing/problem";
import { Solution } from "@/components/landing/solution";
import { Features } from "@/components/landing/features";
import { DemoPreview } from "@/components/landing/demo-preview";
import { ResourceTypes } from "@/components/landing/resource-types";
import { HowItWorks } from "@/components/landing/how-it-works";
import { FinalCta } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/footer";

export const metadata: Metadata = {
  title: "WebVault — Your Internet, Organized",
  description:
    "Save, organize, and rediscover everything useful you find online. WebVault turns scattered bookmarks into an intelligent personal resource library.",
};

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-background">
      <LandingNavbar />
      <main>
        <Hero />
        <Problem />
        <Solution />
        <Features />
        <DemoPreview />
        <ResourceTypes />
        <HowItWorks />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
