import { useState } from "react";
import { Info, Mail } from "lucide-react";
import { BillingToggle, PlanCards } from "@/components/billing/PlanCards";
import { Alert, Button, Card, Container, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { useAuth } from "@/lib/auth";
import type { Plan } from "@/lib/plans";
import { navigate } from "@/lib/router";
import { useStore } from "@/lib/store";
import type { BillingCycle } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Pricing                                                             */
/* ------------------------------------------------------------------ */

export function PricingSection() {
  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const { user } = useAuth();
  const store = useStore();

  const handleSelect = (plan: Plan) => {
    if (user) {
      navigate("/dashboard/billing");
      return;
    }
    navigate(`/signup?next=/dashboard/billing&plan=${plan.id}`);
  };

  return (
    <section id="pricing" className="scroll-mt-20 border-y border-slate-200/70 bg-canvas py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Pricing"
            title="Simple pricing that grows with you"
            description="Start free. Upgrade when you need more generations, advanced tools or automation. No setup fees, no contracts."
          />
        </Reveal>
        <Reveal delay={80} className="mt-10 flex justify-center">
          <BillingToggle cycle={cycle} onChange={setCycle} />
        </Reveal>
        <Reveal delay={140} className="mt-12">
          <PlanCards cycle={cycle} onSelect={handleSelect} currentPlan={user ? store.plan : undefined} />
        </Reveal>
        <p className="mt-8 text-center text-sm text-slate-500">
          Prices in USD. Taxes may apply. Change or cancel your plan anytime from Billing.
        </p>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials (clearly labelled placeholders)                        */
/* ------------------------------------------------------------------ */

const TESTIMONIALS = [
  {
    quote:
      "I used to spend Sunday nights writing social posts for the week. Now it's fifteen minutes, and the voice still sounds like us.",
    name: "Jordan M.",
    role: "Owner, neighbourhood bakery",
    initials: "JM",
  },
  {
    quote:
      "The support reply drafts alone justified the subscription. Our response time went from a day to under an hour.",
    name: "Priya S.",
    role: "Founder, two-person cleaning service",
    initials: "PS",
  },
  {
    quote:
      "Finally an AI tool that doesn't assume I have a marketing team. The automation blueprints were surprisingly practical.",
    name: "Marcus T.",
    role: "Freelance consultant",
    initials: "MT",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="scroll-mt-20 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="Made for the people who do everything themselves"
          />
          <div className="mt-6 flex justify-center">
            <Alert tone="info" icon={<Info className="h-4 w-4" aria-hidden />} className="max-w-xl">
              Placeholder testimonials — the quotes below are sample content for layout purposes, not real customer
              feedback.
            </Alert>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, index) => (
            <Reveal key={item.name} delay={index * 80} className="h-full">
              <Card className="flex h-full flex-col p-6">
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-amber-400" aria-label="Sample rating">
                    {Array.from({ length: 5 }).map((_, star) => (
                      <svg key={star} viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden>
                        <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L10 14.8l-5.3 2.8 1.1-5.8L1.5 7.7l5.9-.8L10 1.5z" />
                      </svg>
                    ))}
                  </div>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                    Sample
                  </span>
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-slate-700">“{item.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy-50 text-sm font-semibold text-navy-800 ring-1 ring-navy-100">
                    {item.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-950">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.role} · placeholder</p>
                  </div>
                </figcaption>
              </Card>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

const FAQS = [
  {
    q: "How does pricing work?",
    a: "There are three plans: Starter (free), Professional ($19/month) and Business ($39/month). Yearly billing saves about 20%. You can change or cancel your plan anytime from the Billing page — no contracts, no setup fees.",
  },
  {
    q: "How many AI generations do I get each month?",
    a: "Starter includes 20 generations per month, Professional includes 500 and Business includes 2,000. Your counter resets on the first day of each month and your current usage is always visible in the dashboard.",
  },
  {
    q: "What happens when I reach my limit?",
    a: "You can keep browsing your history and the dashboard, but new generations pause until the next month or until you upgrade. Upgrading takes effect immediately once payment is confirmed.",
  },
  {
    q: "Can I change or cancel my subscription later?",
    a: "Yes. Upgrades, downgrades and cancellations are handled from Billing. Payments and renewals are processed by Stripe once the billing integration is connected for your deployment.",
  },
  {
    q: "Is my business data private?",
    a: "Yes. The details you enter are used only to produce your results and are never sold or shared with third parties for marketing. Data is encrypted in transit, and you can delete your account and all associated data from Settings at any time. See the Privacy Policy for details.",
  },
  {
    q: "How do I get started?",
    a: "Create a free account, choose one of the six AI tools, answer a few questions and click Generate. No credit card is required and the first result usually takes under a minute.",
  },
  {
    q: "Do I need technical skills to use it?",
    a: "No. Every tool is a short guided form with sensible defaults. Results are written in plain language and you can edit, copy or download them in one click.",
  },
  {
    q: "Which AI models power Small Business AI?",
    a: "Requests are sent to a server-side endpoint that is configured by the platform operator, so provider keys are never exposed in the browser. If no endpoint is configured for your deployment, results are produced by built-in offline templates and clearly labelled as such.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 border-t border-slate-200/70 bg-canvas py-20 lg:py-28">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <SectionHeading
            align="left"
            eyebrow="FAQ"
            title="Questions, answered"
            description="Everything about pricing, usage, privacy and getting started."
          />
          <Card className="mt-8 p-5">
            <p className="text-sm font-semibold text-navy-950">Still have a question?</p>
            <p className="mt-1 text-sm text-slate-600">We usually reply within one business day.</p>
            <Button
              href="mailto:hello@smallbusiness.ai"
              variant="secondary"
              size="sm"
              className="mt-4"
              icon={<Mail className="h-4 w-4" aria-hidden />}
            >
              Contact support
            </Button>
          </Card>
        </Reveal>

        <Reveal delay={80} className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white px-6 shadow-card">
            {FAQS.map((item, index) => {
              const open = openIndex === index;
              const panelId = `faq-panel-${index}`;
              return (
                <div key={item.q} className="border-b border-slate-200 last:border-b-0">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="text-base font-semibold text-navy-950">{item.q}</span>
                    <svg
                      viewBox="0 0 20 20"
                      className={cn("h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200", open && "rotate-180")}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      aria-hidden
                    >
                      <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <div
                    id={panelId}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300 ease-out",
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pr-8 leading-relaxed text-slate-600">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function cn(...values: Array<string | false | undefined>): string {
  return values.filter(Boolean).join(" ");
}
