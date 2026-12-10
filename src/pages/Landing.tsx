import { useEffect } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Solutions } from "@/components/landing/Solutions";
import { HowItWorks, WhyUs } from "@/components/landing/Steps";
import { Faq, PricingSection, Testimonials } from "@/components/landing/Sections";
import { About, CtaBand, Footer } from "@/components/landing/Closing";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { scrollToSection, useRoute } from "@/lib/router";

const SECTION_BY_PATH: Record<string, string> = {
  "/features": "features",
  "/solutions": "solutions",
  "/how-it-works": "how-it-works",
  "/why": "why",
  "/pricing": "pricing",
  "/testimonials": "testimonials",
  "/faq": "faq",
  "/about": "about",
};

export const LANDING_PATHS = new Set(["/", ...Object.keys(SECTION_BY_PATH)]);

export function Landing() {
  const { path } = useRoute();

  useEffect(() => {
    const sectionId = SECTION_BY_PATH[path];
    if (sectionId) {
      const timer = window.setTimeout(() => scrollToSection(sectionId), 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="min-h-screen bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
     { /*  <ErrorBoundary title="This section failed to render">
          <Hero />
          <Features />
          <Solutions />
          <HowItWorks />
          <WhyUs />
          <PricingSection />
          <Testimonials />
          <Faq />
          <About />
          <CtaBand />
        </ErrorBoundary>
    */}
      </main>
      <Footer />
    </div>
  );
}
