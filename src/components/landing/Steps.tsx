import { Clock, HeartHandshake, Layers, MousePointerClick, Sparkles, TrendingUp, UserPlus, Wallet } from "lucide-react";
import { Button, Card, Container, IconTile, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { Link } from "@/lib/router";

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your account",
    description: "Sign up in under a minute with just your name and email. No credit card and no setup call.",
    meta: "Free to start",
  },
  {
    icon: MousePointerClick,
    title: "Choose an AI tool",
    description:
      "Pick from six guided tools — marketing, content, support, automation, planning or website copy — and answer a few simple questions.",
    meta: "6 guided tools",
  },
  {
    icon: TrendingUp,
    title: "Generate results and grow your business",
    description:
      "Get a ready-to-use draft in seconds. Edit, copy or download it, then come back for more as the business grows.",
    meta: "First result in under a minute",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-t border-slate-200/70 bg-canvas py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title="Three steps. No learning curve."
            description="From sign-up to a finished draft in the time it takes to make a coffee."
          />
        </Reveal>

        <div className="relative mt-16">
          <div className="absolute left-[16.6%] right-[16.6%] top-7 hidden h-px bg-linear-to-r from-slate-200 via-brand-200 to-slate-200 lg:block" aria-hidden />
          <ol className="grid gap-10 lg:grid-cols-3 lg:gap-8">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 100}>
                <li className="relative flex flex-col items-center text-center lg:items-center">
                  <span className="relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-white shadow-raised ring-4 ring-canvas">
                    <step.icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand-600">
                    Step {index + 1}
                  </span>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-navy-950">{step.title}</h3>
                  <p className="mt-3 max-w-sm leading-relaxed text-slate-600">{step.description}</p>
                  <span className="mt-4 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                    {step.meta}
                  </span>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why choose                                                          */
/* ------------------------------------------------------------------ */

const REASONS = [
  {
    icon: Sparkles,
    title: "Easy to use",
    description: "Guided forms, plain-language results and no prompt engineering. If you can fill in a form, you can use it.",
  },
  {
    icon: Clock,
    title: "Saves time and money",
    description: "Finish in seconds what used to take an evening — without paying an agency, a freelancer or a new hire.",
  },
  {
    icon: Wallet,
    title: "Affordable AI solutions",
    description: "Start free and upgrade from $19 a month. Every plan includes the essentials, with no hidden fees.",
  },
  {
    icon: HeartHandshake,
    title: "Designed for small businesses",
    description: "Built around how owners actually work: local audiences, lean teams, real budgets and limited time.",
  },
  {
    icon: Layers,
    title: "All essential AI tools in one platform",
    description: "Marketing, content, support, automation, planning and web copy — one workspace, one history, one login.",
  },
];

export function WhyUs() {
  return (
    <section id="why" className="scroll-mt-20 py-20 lg:py-28">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              align="left"
              eyebrow="Why Small Business AI"
              title="Everything you need. Nothing you have to manage."
              description="Most AI tools are built for teams with time to tinker. This one is built for the owner who has neither the time nor the budget — and still deserves the leverage."
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to="/signup" icon={<Sparkles className="h-4 w-4" aria-hidden />}>
                Start for Free
              </Button>
              <Button to="/pricing" variant="secondary">
                See pricing
              </Button>
            </div>
          </div>
        </Reveal>

        <div className="space-y-4 lg:col-span-7">
          {REASONS.map((reason, index) => (
            <Reveal key={reason.title} delay={index * 60}>
              <Card hover className="flex gap-5 p-5 sm:p-6">
                <IconTile icon={reason.icon} size="lg" />
                <div>
                  <h3 className="text-lg font-semibold text-navy-950">{reason.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-slate-600">{reason.description}</p>
                </div>
              </Card>
            </Reveal>
          ))}
          <p className="pt-2 text-sm text-slate-500">
            Want to see it in action?{" "}
            <Link to="/features" className="font-medium text-brand-700 hover:underline">
              Explore the six tools
            </Link>
            .
          </p>
        </div>
      </Container>
    </section>
  );
}
