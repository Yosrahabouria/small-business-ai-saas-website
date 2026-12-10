import { useState } from "react";
import { ArrowUpRight, MapPin, Rocket, Store, Users, type LucideIcon } from "lucide-react";
import { Card, Container, IconTile, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { useAuth } from "@/lib/auth";
import { Link } from "@/lib/router";
import { getTool } from "@/lib/tools";
import type { ToolId } from "@/lib/types";
import { cn } from "@/utils/cn";

interface Audience {
  id: string;
  label: string;
  icon: LucideIcon;
  headline: string;
  description: string;
  tools: ToolId[];
  example: { label: string; text: string };
}

const AUDIENCES: Audience[] = [
  {
    id: "retail",
    label: "Retail & E-commerce",
    icon: Store,
    headline: "Sell more with less marketing overhead",
    description:
      "Keep product pages fresh, answer “where is my order?” in seconds, and run promotions across every channel from one place.",
    tools: ["marketing", "content", "support"],
    example: {
      label: "Example output · Product description",
      text: "Handmade full-grain leather wallet. Slim enough for a front pocket, built to age beautifully. Made in small batches — monogramming available at checkout.",
    },
  },
  {
    id: "agencies",
    label: "Agencies & Freelancers",
    icon: Users,
    headline: "Deliver more clients without more late nights",
    description:
      "Draft proposals, client emails and campaign copy in each client's voice, then systemise the reporting you redo every month.",
    tools: ["content", "assistant", "automation"],
    example: {
      label: "Example output · Client onboarding email",
      text: "Welcome aboard — here's what happens next: a 30-minute kickoff call, a shared roadmap within 48 hours, and a weekly note every Friday. No surprises.",
    },
  },
  {
    id: "local",
    label: "Local services",
    icon: MapPin,
    headline: "Book more jobs and answer every enquiry",
    description:
      "Reply to reviews and enquiries instantly, write service pages that rank locally, and automate reminders so no-shows drop.",
    tools: ["support", "website", "marketing"],
    example: {
      label: "Example output · Service page hero",
      text: "Same-day plumbing repairs with upfront pricing. Northside Plumbing is at your door in under two hours — book a visit now.",
    },
  },
  {
    id: "startups",
    label: "Startups & founders",
    icon: Rocket,
    headline: "Move faster than your headcount",
    description:
      "Validate ideas, plan the quarter and ship launch copy without waiting on a hire. Automation picks up the busywork in between.",
    tools: ["assistant", "automation", "website"],
    example: {
      label: "Example output · Launch plan, first week",
      text: "Day 1–2: finalize the waitlist page. Day 3: send personal notes to the first 50 sign-ups. Day 5: publish the launch post and pin it.",
    },
  },
];

export function Solutions() {
  const [activeId, setActiveId] = useState(AUDIENCES[0].id);
  const { user } = useAuth();
  const active = AUDIENCES.find((audience) => audience.id === activeId) ?? AUDIENCES[0];

  return (
    <section id="solutions" className="scroll-mt-20 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Solutions"
            title="Built for the way small businesses actually work"
            description="Choose your situation — Small Business AI adapts the tools, templates and tone to fit it."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div
              role="tablist"
              aria-label="Business types"
              className="flex gap-2 overflow-x-auto scroll-x pb-1 lg:flex-col lg:overflow-visible"
            >
              {AUDIENCES.map((audience) => {
                const selected = audience.id === activeId;
                return (
                  <button
                    key={audience.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(audience.id)}
                    className={cn(
                      "flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all duration-150",
                      selected
                        ? "border-navy-900 bg-navy-900 text-white shadow-raised"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                    )}
                  >
                    <audience.icon className={cn("h-4 w-4 shrink-0", selected ? "text-brand-300" : "text-slate-400")} aria-hidden />
                    {audience.label}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div className="lg:col-span-8">
            <div key={active.id} role="tabpanel" className="animate-fade-up">
              <Card className="h-full p-6 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <IconTile icon={active.icon} size="lg" className="bg-navy-50 text-navy-800 ring-navy-100" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{active.label}</p>
                    <h3 className="mt-1 text-xl font-semibold tracking-tight text-navy-950 sm:text-2xl">{active.headline}</h3>
                  </div>
                </div>
                <p className="mt-5 leading-relaxed text-slate-600">{active.description}</p>

                <h4 className="mt-8 text-xs font-semibold uppercase tracking-wider text-slate-500">Recommended tools</h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {active.tools.map((id) => {
                    const tool = getTool(id);
                    if (!tool) return null;
                    const target = user ? `/dashboard/tools/${tool.id}` : `/signup?next=/dashboard/tools/${tool.id}`;
                    return (
                      <Link
                        key={id}
                        to={target}
                        className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-all duration-150 hover:border-brand-200 hover:bg-brand-50/40"
                      >
                        <IconTile icon={tool.icon} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-navy-950">{tool.name}</p>
                          <p className="truncate text-xs text-slate-500">{tool.short}</p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-brand-600" aria-hidden />
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-6 rounded-xl border border-slate-200 bg-canvas p-4">
                  <p className="text-xs font-semibold text-slate-500">{active.example.label}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{active.example.text}</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
