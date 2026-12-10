import { ArrowRight, Check, Sparkles } from "lucide-react";
import { DashboardPreview } from "./DashboardPreview";
import { Badge, Button, Container } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";
import { Link } from "@/lib/router";

const TRUST = ["No credit card required", "Free plan, forever", "Cancel anytime"];

const STRIP = [
  { value: "6", label: "AI tools in one workspace" },
  { value: "< 60s", label: "to a usable first draft" },
  { value: "3", label: "plans that scale with you" },
  { value: "24/7", label: "answers for your customers" },
];

export function Hero() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-grid mask-fade opacity-70" aria-hidden />
      <div
        className="pointer-events-none absolute -top-48 left-1/2 -z-10 h-[520px] w-[960px] -translate-x-1/2 rounded-full bg-brand-100/50 blur-3xl"
        aria-hidden
      />

      <Container className="grid items-center gap-14 pb-16 pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="animate-fade-up lg:col-span-5">
          <Badge variant="blue" dot>
            New · Business automation workflows
          </Badge>
          <h1 className="mt-6 text-balance text-[2.5rem] font-semibold leading-[1.06] tracking-tight text-navy-950 sm:text-5xl lg:text-[3.5rem]">
            Your Business Deserves a Smarter Way to Work.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Power your business with AI. Automate everyday tasks, create professional content, and manage your
            business more efficiently — all in one platform.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              to={user ? "/dashboard" : "/signup"}
              size="lg"
              icon={<Sparkles className="h-5 w-5" aria-hidden />}
            >
              Start for Free
            </Button>
            <Button to="/features" size="lg" variant="secondary" iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}>
              Explore Features
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
            {TRUST.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-brand-600" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up lg:col-span-7" style={{ animationDelay: "140ms" }}>
          <DashboardPreview />
        </div>
      </Container>

      <Container className="pb-6 lg:pb-10">
        <dl className="grid grid-cols-2 gap-y-6 rounded-2xl border border-slate-200 bg-white/70 px-6 py-6 shadow-card backdrop-blur sm:grid-cols-4">
          {STRIP.map((item) => (
            <div key={item.label} className="text-center sm:px-4">
              <dt className="sr-only">{item.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight text-navy-950 tabular-nums">{item.value}</dd>
              <dd className="mt-1 text-sm text-slate-500">{item.label}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-center text-xs text-slate-400">
          Preview shows sample data.{" "}
          <Link to="/signup" className="font-medium text-brand-700 hover:underline">
            Create a free account
          </Link>{" "}
          to try it yourself.
        </p>
      </Container>
    </section>
  );
}
