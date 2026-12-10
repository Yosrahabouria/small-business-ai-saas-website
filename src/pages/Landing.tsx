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
    <section className="min-h-[75vh] flex items-center justify-center px-6 py-24 bg-gradient-to-br from-white via-slate-50 to-blue-50">
    <div className="max-w-4xl mx-auto text-center space-y-8">

      <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
        ✨ Your AI-powered business toolkit
      </span>

      <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900">
        Grow Your Business.
        <span className="block text-blue-600 mt-2">
          Work Smarter with AI.
        </span>
      </h1>

      <p className="max-w-2xl mx-auto text-lg md:text-xl leading-relaxed text-slate-600">
        Discover smarter ways to market your business, create engaging
        content, support customers, automate workflows, and build your
        brand — all in one place.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        {["AI Marketing", "Content Creation", "Customer Support", "Automation"].map((item) => (
          <span
            key={item}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm"
          >
            {item}
          </span>
        ))}
      </div>

      <p className="text-xs text-slate-400">
        Tools and features vary by subscription plan.
      </p>

    </div>
  </section>
      </main>
      <Footer />
    </div>
  );
}
