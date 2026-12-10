import { useEffect, useState } from "react";
import { AlertCircle, CreditCard, FileText, Receipt, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { BillingToggle, PlanCards } from "@/components/billing/PlanCards";
import { ConfirmDialog, Modal, useToast } from "@/components/ui/overlays";
import { Alert, Badge, Button, Card, IconTile, ProgressBar } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/billing";
import { getIntegrations } from "@/lib/config";
import { nextPeriodLabel } from "@/lib/format";
import { isFreePlan, PLAN_RANK, type Plan } from "@/lib/plans";
import { useRoute } from "@/lib/router";
import { useStore } from "@/lib/store";
import type { BillingCycle, PlanId } from "@/lib/types";

export function BillingPage() {
  const { user } = useAuth();
  const store = useStore();
  const toast = useToast();
  const { query } = useRoute();
  const [cycle, setCycle] = useState<BillingCycle>(store.cycle);
  const [pending, setPending] = useState<PlanId | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [setupPlan, setSetupPlan] = useState<Plan | null>(null);
  const [demoPlan, setDemoPlan] = useState<Plan | null>(null);

  const billing = getIntegrations().find((integration) => integration.id === "billing");
  const stripeConnected = billing?.state === "connected";
  const plan = store.planInfo;
  const price = plan.price[store.cycle];
  const isUpgrade = (target: Plan) => PLAN_RANK[target.id] > PLAN_RANK[store.plan];

  useEffect(() => {
    const status = query.get("status");
    if (!status) return;
    if (status === "success") {
      toast.push({
        variant: "success",
        title: "Payment successful",
        description: "Your plan updates once Stripe confirms the subscription — usually within a minute.",
      });
    } else if (status === "cancelled") {
      toast.push({ variant: "info", title: "Checkout cancelled", description: "You weren't charged and your plan is unchanged." });
    }
  }, [query, toast]);

  const select = async (target: Plan) => {
    setPending(target.id);
    setCheckoutError(null);
    const result = await createCheckoutSession(target.id, cycle, user?.email ?? null);
    setPending(null);
    if (result.ok) {
      window.location.assign(result.redirectUrl);
      return;
    }
    if (result.reason === "not-configured") {
      setSetupPlan(target);
      return;
    }
    setCheckoutError(result.message);
  };

  const activateDemo = () => {
    if (!demoPlan) return;
    store.setPlan(demoPlan.id, cycle);
    setDemoPlan(null);
    setSetupPlan(null);
    toast.push({
      variant: "info",
      title: `${demoPlan.name} plan activated (demo)`,
      description: "No payment was processed and no Stripe subscription was created.",
    });
  };

  return (
    <DashboardShell title="Billing" description="Manage your plan, usage and payment.">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Plan & billing</h2>
          <p className="mt-1 text-sm text-slate-500">Change plans anytime. Usage resets on {nextPeriodLabel()}.</p>
        </div>
        <Badge variant={stripeConnected ? "success" : "warning"} dot>
          {stripeConnected ? "Stripe connected" : "Stripe not connected"}
        </Badge>
      </div>

      {!stripeConnected && (
        <Alert tone="warning" icon={<AlertCircle className="h-4 w-4" aria-hidden />} className="mt-5" title="Setup requirement: billing is not connected">
          {billing?.detail} No payment can be taken from this build until it is.{" "}
          <a href="#/setup" className="font-semibold underline underline-offset-2">
            See the setup guide
          </a>
          .
        </Alert>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <IconTile icon={CreditCard} size="lg" />
              <div>
                <p className="text-sm font-medium text-slate-500">Current plan</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-navy-950">{plan.name}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {isFreePlan(plan) ? "Free forever" : `$${price} / month, billed ${store.cycle}`}
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-canvas px-4 py-3 text-right">
              <p className="text-xs font-medium text-slate-500">Generations used</p>
              <p className="text-xl font-semibold text-navy-950 tabular-nums">
                {store.usageCount} <span className="text-sm font-medium text-slate-400">/ {store.limit}</span>
              </p>
            </div>
          </div>
          <ProgressBar value={store.usagePercent} tone={store.usagePercent > 85 ? "warning" : "brand"} className="mt-5" />
          <ul className="mt-5 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
            {plan.features.slice(0, 4).map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                {feature}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <IconTile icon={Receipt} size="md" />
            <div>
              <p className="text-sm font-semibold text-navy-950">Payment method</p>
              <p className="text-xs text-slate-500">{stripeConnected ? "Managed by Stripe" : "Added during Stripe checkout"}</p>
            </div>
          </div>
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-4 text-center">
            <FileText className="mx-auto h-6 w-6 text-slate-300" aria-hidden />
            <p className="mt-2 text-sm font-medium text-slate-600">No invoices yet</p>
            <p className="mt-1 text-xs text-slate-500">Invoices appear here after your first paid cycle.</p>
          </div>
        </Card>
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-semibold text-navy-950">Change plan</h3>
        <BillingToggle cycle={cycle} onChange={setCycle} />
      </div>

      {checkoutError && (
        <Alert tone="danger" className="mt-4" title="Checkout couldn't start">
          {checkoutError}
        </Alert>
      )}

      <PlanCards
        className="mt-6"
        cycle={cycle}
        onSelect={(target) => void select(target)}
        currentPlan={store.plan}
        pendingPlan={pending}
        ctaFor={(target) => (target.id === store.plan ? "Current plan" : isUpgrade(target) ? `Upgrade to ${target.name}` : `Switch to ${target.name}`)}
      />

      <Modal
        open={setupPlan !== null}
        onClose={() => setSetupPlan(null)}
        title="Stripe isn't connected yet"
        description={setupPlan ? `You selected the ${setupPlan.name} plan (${cycle}). Billing is a setup requirement for this deployment.` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSetupPlan(null)}>
              Not now
            </Button>
            <Button
              variant="ghost"
              onClick={() => setupPlan && setDemoPlan(setupPlan)}
              className="text-slate-600"
              icon={<AlertCircle className="h-4 w-4 text-amber-500" aria-hidden />}
            >
              Activate without payment (demo only)
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-sm text-slate-600">
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800 ring-1 ring-amber-100">
            No payment has been taken and your plan is unchanged.
          </p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Deploy <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">supabase/functions/stripe-checkout</code> and set{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">STRIPE_SECRET_KEY</code> plus the price ids for this plan.
            </li>
            <li>
              Set <code className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">VITE_BILLING_ENDPOINT</code> to the function URL, or enter it in Settings → Integrations.
            </li>
            <li>Deploy the webhook so plan changes are written back to the profile automatically.</li>
          </ol>
          <p>
            Full instructions are in <a href="#/setup" className="font-medium text-brand-700 underline underline-offset-2">the setup guide</a>.
          </p>
        </div>
      </Modal>

      <ConfirmDialog
        open={demoPlan !== null}
        onClose={() => setDemoPlan(null)}
        onConfirm={activateDemo}
        title={`Activate ${demoPlan?.name ?? ""} without payment?`}
        description="For testing the upgrade flow only. No payment is processed, no Stripe subscription is created, and the plan resets if the deployment is reconfigured."
        confirmLabel="Activate demo plan"
      />
    </DashboardShell>
  );
}
