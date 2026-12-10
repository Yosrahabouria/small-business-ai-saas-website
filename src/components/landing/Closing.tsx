import { ArrowRight, Mail, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Container, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { Link } from "@/lib/router";
import { useAuth } from "@/lib/auth";

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

const VALUES = [
  { icon: Zap, title: "Clarity over complexity", text: "Every feature has to save a real owner real time, or it doesn't ship." },
  { icon: ShieldCheck, title: "Trust by default", text: "Your data is yours. We label what is real and what is a setup requirement." },
  { icon: Users, title: "Built for the bootstrapped", text: "Local audiences, lean teams and real budgets are the default, not the edge case." },
];

export function About() {
  return (
    <section id="about" className="scroll-mt-20 py-20 lg:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-6">
          <SectionHeading
            align="left"
            eyebrow="About us"
            title="AI for the businesses that keep neighbourhoods running."
            description="Small Business AI was started on a simple belief: the bakery, the plumber and the freelance designer deserve the same leverage as the companies with a marketing department. We build focused, honest tools that give it to them."
          />
          <p className="mt-5 leading-relaxed text-slate-600">
            Work Smarter. Grow Faster. That is the whole promise — automate the repetitive, draft the everyday, and
            leave you more time for the part of the business only you can do.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to="/signup" iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}>
              Create your account
            </Button>
            <Button href="mailto:hello@smallbusiness.ai" variant="secondary" icon={<Mail className="h-4 w-4" aria-hidden />}>
              Say hello
            </Button>
          </div>
        </Reveal>

        <Reveal delay={100} className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 shadow-float">
            <div
              className="relative h-72 w-full overflow-hidden bg-linear-to-br from-[#07172d] via-[#17365c] to-[#315b83] sm:h-96"
              aria-hidden="true"
            >
              <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl" />
              <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />
              <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [background-size:36px_36px]" />
            </div>
            <div className="absolute inset-0 bg-linear-to-t from-navy-950/85 via-navy-950/20 to-transparent" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <ul className="grid gap-3 sm:grid-cols-3">
                {VALUES.map((value) => (
                  <li key={value.title} className="rounded-xl border border-white/15 bg-white/10 p-3 text-white backdrop-blur-md">
                    <value.icon className="h-4 w-4 text-brand-300" aria-hidden />
                    <p className="mt-2 text-sm font-semibold">{value.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-navy-100">{value.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Final CTA                                                           */
/* ------------------------------------------------------------------ */

export function CtaBand() {
  const { user } = useAuth();
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 text-white lg:py-24">
      <div className="absolute inset-0 bg-grid-light opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-72 w-[720px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-3xl" aria-hidden />
      <Container className="relative text-center">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-navy-100">
            <Sparkles className="h-3.5 w-3.5 text-brand-300" aria-hidden />
            Work Smarter. Grow Faster.
          </p>
          <h2 className="mx-auto mt-6 max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Ready to give your business a smarter way to work?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-navy-200">
            Start free, pick a tool and have your first result in under a minute. No credit card required.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Button to={user ? "/dashboard" : "/signup"} size="lg" variant="inverse" icon={<Sparkles className="h-5 w-5" aria-hidden />}>
              Start for Free
            </Button>
            <Button to="/pricing" size="lg" variant="outline-light" iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}>
              View pricing
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

const FOOTER_COLUMNS: Array<{ title: string; links: Array<{ label: string; to?: string; href?: string }> }> = [
  {
    title: "Product",
    links: [
      { label: "Features", to: "/features" },
      { label: "Solutions", to: "/solutions" },
      { label: "Pricing", to: "/pricing" },
      { label: "How it works", to: "/how-it-works" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Testimonials", to: "/testimonials" },
      { label: "FAQ", to: "/faq" },
      { label: "Contact", href: "mailto:hello@smallbusiness.ai" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms of Service", to: "/terms" },
      { label: "Setup requirements", to: "/setup" },
    ],
  },
];

const SOCIALS = [
  {
    label: "X",
    href: "https://x.com/",
    path: "M18.9 2H22l-7.1 8.1L23 22h-6.6l-5.2-6.8L5.3 22H2.2l7.6-8.7L2 2h6.8l4.7 6.2L18.9 2zm-1.2 18h1.8L7.4 3.9H5.5L17.7 20z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    path: "M20.4 3H3.6A.6.6 0 0 0 3 3.6v16.8a.6.6 0 0 0 .6.6h16.8a.6.6 0 0 0 .6-.6V3.6a.6.6 0 0 0-.6-.6zM8.3 18.4H5.7V9.7h2.6v8.7zM7 8.6a1.6 1.6 0 1 1 0-3.1 1.6 1.6 0 0 1 0 3.1zm11.4 9.8h-2.6v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3h-2.6V9.7h2.5v1.2h.1c.3-.7 1.2-1.4 2.5-1.4 2.7 0 3.1 1.7 3.1 4v4.9z",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/",
    path: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.2zM9.8 15.1V8.9l6 3.1-6 3.1z",
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-200 bg-white">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
              Work Smarter. Grow Faster. AI automation and productivity for small businesses, freelancers and local
              services worldwide.
            </p>
            <div className="mt-5 flex gap-2">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Small Business AI on ${social.label} (placeholder link)`}
                  title={`${social.label} — placeholder link`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-navy-900 hover:bg-navy-900 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-semibold text-navy-950">{column.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.to ? (
                        <Link to={link.to} className="text-sm text-slate-600 transition-colors hover:text-navy-950">
                          {link.label}
                        </Link>
                      ) : (
                        <a href={link.href} className="text-sm text-slate-600 transition-colors hover:text-navy-950">
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Small Business AI. All rights reserved.</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Legal">
            <Link to="/privacy" className="hover:text-navy-950">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-navy-950">
              Terms
            </Link>
            <Link to="/setup" className="hover:text-navy-950">
              Setup requirements
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
