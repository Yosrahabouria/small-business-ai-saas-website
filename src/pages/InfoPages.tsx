import { useEffect, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, Check, Info } from "lucide-react";
import { Footer } from "@/components/landing/Closing";
import { Navbar } from "@/components/landing/Navbar";
import { Badge, Button, Container } from "@/components/ui/primitives";
import { getIntegrations } from "@/lib/config";
import { Link } from "@/lib/router";
import { cn } from "@/utils/cn";

function DocLayout({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Container className="max-w-3xl py-14 lg:py-20">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy-950">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </Link>
          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-navy-950 sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">Last updated: {updated}</p>
          <div className="prose-like mt-10 space-y-6 text-[15px] leading-relaxed text-slate-700">{children}</div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}

function H({ children }: { children: ReactNode }) {
  return <h2 className="pt-2 text-xl font-semibold tracking-tight text-navy-950">{children}</h2>;
}

function TemplateNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <DocLayout title="Privacy Policy" updated="Template — review before launch">
      <TemplateNote>
        This is a template policy describing how this build handles data. Have it reviewed by counsel and adapted to your
        jurisdiction and processors before publishing.
      </TemplateNote>
      <H>What we collect</H>
      <p>
        Account details you provide (name, email, password), the inputs you enter into AI tools, the results you generate,
        and basic usage information needed to operate the service (plan, usage counts, timestamps).
      </p>
      <H>How we use it</H>
      <p>
        To provide the service: to authenticate you, generate results, keep your history, enforce plan limits and process
        payments. We do not sell your data and we do not share it with third parties for their own marketing.
      </p>
      <H>AI processing</H>
      <p>
        Inputs are sent to the AI provider configured by the platform operator solely to produce your result. Provider
        keys and request handling live on the server; the browser never sees them. When no provider is configured, results
        come from built-in offline templates and nothing leaves your browser.
      </p>
      <H>Storage and security</H>
      <p>
        Data is encrypted in transit. Production deployments store accounts in Supabase with row-level security so each
        user can only reach their own records. Local demo accounts are stored in your browser only.
      </p>
      <H>Your rights</H>
      <p>
        You can export or delete your history at any time from the dashboard, and delete your account (including all
        associated data) from Settings. Requests for access, correction or deletion can also be sent to
        hello@smallbusiness.ai.
      </p>
      <H>Contact</H>
      <p>Questions about privacy: hello@smallbusiness.ai.</p>
    </DocLayout>
  );
}

export function TermsPage() {
  return (
    <DocLayout title="Terms of Service" updated="Template — review before launch">
      <TemplateNote>
        This is a template agreement. Have it reviewed by counsel and adapted to your business, jurisdiction and payment
        processor requirements before publishing.
      </TemplateNote>
      <H>1. The service</H>
      <p>
        Small Business AI provides AI-assisted tools for marketing, content, customer support, automation planning and
        website copy. Features vary by plan and may change over time.
      </p>
      <H>2. Your account</H>
      <p>
        You are responsible for the accuracy of your account details and for keeping your credentials secure. One
        workspace per account; sharing credentials is not permitted.
      </p>
      <H>3. Plans, billing and cancellation</H>
      <p>
        The Starter plan is free. Paid plans are billed monthly or yearly in USD and renew automatically until cancelled.
        You can change or cancel a plan at any time from Billing; changes take effect at the end of the current period
        unless stated otherwise. Taxes may apply.
      </p>
      <H>4. Usage limits</H>
      <p>
        Each plan includes a monthly number of generations. Limits reset on the first day of each month. We may pause
        generation if limits are exceeded or the service is abused.
      </p>
      <H>5. Acceptable use</H>
      <p>
        You may not use the service to generate unlawful, deceptive or infringing content, to send unsolicited messages,
        or to reverse-engineer or overload the platform.
      </p>
      <H>6. AI output</H>
      <p>
        Generated content is a starting point. You are responsible for reviewing it for accuracy and compliance before
        publishing. Results labelled “offline template” are produced by built-in templates, not an AI model.
      </p>
      <H>7. Liability</H>
      <p>
        The service is provided “as is”. To the extent permitted by law, our liability is limited to the amount you paid
        in the twelve months preceding the claim.
      </p>
      <H>8. Contact</H>
      <p>Questions about these terms: hello@smallbusiness.ai.</p>
    </DocLayout>
  );
}

const STEPS = [
  {
    title: "Create a Supabase project",
    body: (
      <>
        Run <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">supabase/schema.sql</code> in the SQL editor to create the profiles, usage and
        generations tables with row-level security, then deploy the three Edge Functions in <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">supabase/functions</code>.
      </>
    ),
  },
  {
    title: "Add server secrets",
    body: (
      <>
        Set <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">OPENAI_API_KEY</code>,{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">STRIPE_SECRET_KEY</code>,{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">STRIPE_WEBHOOK_SECRET</code> and the four{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">STRIPE_PRICE_*</code> ids as function secrets. They never reach the browser.
      </>
    ),
  },
  {
    title: "Point the frontend at the functions",
    body: (
      <>
        Copy <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">.env.example</code> to{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">.env</code> and fill in{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">VITE_SUPABASE_URL</code>,{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">VITE_SUPABASE_ANON_KEY</code>,{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">VITE_AI_ENDPOINT</code> and{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">VITE_BILLING_ENDPOINT</code>. Only public values may use the VITE_ prefix.
      </>
    ),
  },
  {
    title: "Configure Stripe",
    body: (
      <>
        Create monthly and yearly prices for Professional and Business, add the checkout success/cancel URLs, and register the
        webhook endpoint for <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">checkout.session.completed</code> and{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">customer.subscription.updated</code>.
      </>
    ),
  },
];

export function SetupPage() {
  const integrations = getIntegrations();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <DocLayout title="Setup requirements" updated={new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}>
      <p>
        This build is a complete frontend with a secure, server-oriented integration layer. Nothing is simulated: when a
        dependency is missing, the product says so and falls back to a clearly labelled behaviour. Here is the current
        status in this browser and what to do to go live.
      </p>
      <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
        {integrations.map((integration) => (
          <li key={integration.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-navy-950">{integration.label}</p>
              <p className="text-sm text-slate-600">{integration.detail}</p>
            </div>
            <Badge
              variant={integration.state === "connected" ? "success" : integration.state === "local" ? "neutral" : "warning"}
              className="shrink-0"
            >
              {integration.state === "connected" ? "Configured" : integration.state === "local" ? "Local demo mode" : "Setup required"}
            </Badge>
          </li>
        ))}
      </ul>
      <H>Going to production</H>
      <ol className="space-y-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
              {index + 1}
            </span>
            <div>
              <p className="font-semibold text-navy-950">{step.title}</p>
              <p className="text-slate-600">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <H>What stays the same for users</H>
      <ul className="space-y-2">
        {[
          "Sign-up, sign-in, sign-out and session persistence",
          "Plan selection, monthly/yearly billing toggle and usage tracking",
          "Generation history, copy/download and workspace management",
          "Clear labelling of anything that is a setup requirement rather than a completed action",
        ].map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check className={cn("mt-0.5 h-4 w-4 shrink-0 text-emerald-600")} aria-hidden />
            {item}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3 pt-2">
        <Button to="/dashboard/settings" icon={<AlertTriangle className="h-4 w-4" aria-hidden />}>
          Open integration settings
        </Button>
        <Button to="/" variant="secondary">
          Back to home
        </Button>
      </div>
    </DocLayout>
  );
}
