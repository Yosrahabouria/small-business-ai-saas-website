import { ArrowRight, Check } from "lucide-react";
import { Card, Container, IconTile, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { useAuth } from "@/lib/auth";
import { Link } from "@/lib/router";
import { TOOLS } from "@/lib/tools";

export function Features() {
  const { user } = useAuth();

  return (
    <section id="features" className="scroll-mt-20 border-y border-slate-200/70 bg-canvas py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="AI tools"
            title="Six AI tools. One workspace."
            description="Everything a small business needs to market, sell, support and run day-to-day operations — without hiring an agency or learning six different apps."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, index) => {
            const target = user ? `/dashboard/tools/${tool.id}` : `/signup?next=/dashboard/tools/${tool.id}`;
            return (
              <Reveal key={tool.id} delay={(index % 3) * 80} className="h-full">
                <Card hover className="group flex h-full flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <IconTile
                      icon={tool.icon}
                      size="lg"
                      className="transition-colors duration-200 group-hover:bg-navy-900 group-hover:text-white group-hover:ring-navy-900"
                    />
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-navy-950">{tool.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{tool.description}</p>
                  <ul className="mt-5 space-y-2">
                    {tool.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-sm text-slate-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={target}
                    className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-600"
                  >
                    Open the tool
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
