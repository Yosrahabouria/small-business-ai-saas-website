import { Check, Star } from "lucide-react";
import { Segmented } from "@/components/ui/form";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { isFreePlan, PLANS, YEARLY_DISCOUNT_LABEL, type Plan } from "@/lib/plans";
import type { BillingCycle, PlanId } from "@/lib/types";
import { cn } from "@/utils/cn";

export function BillingToggle({
  cycle,
  onChange,
  className,
}: {
  cycle: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
  className?: string;
}) {
  return (
    <Segmented
      ariaLabel="Billing cycle"
      className={className}
      value={cycle}
      onChange={onChange}
      options={[
        { value: "monthly", label: "Monthly" },
        {
          value: "yearly",
          label: (
            <span className="inline-flex items-center gap-2">
              Yearly
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {YEARLY_DISCOUNT_LABEL}
              </span>
            </span>
          ),
        },
      ]}
    />
  );
}

export interface PlanCardsProps {
  cycle: BillingCycle;
  onSelect: (plan: Plan) => void;
  currentPlan?: PlanId;
  pendingPlan?: PlanId | null;
  ctaFor?: (plan: Plan) => string;
  className?: string;
}

export function PlanCards({ cycle, onSelect, currentPlan, pendingPlan, ctaFor, className }: PlanCardsProps) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-3 lg:items-stretch", className)}>
      {PLANS.map((plan) => {
        const price = plan.price[cycle];
        const isCurrent = plan.id === currentPlan;
        const recommended = Boolean(plan.recommended);
        const billingNote = isFreePlan(plan)
          ? "Free forever"
          : cycle === "yearly"
            ? `Billed yearly · $${plan.price.yearly * 12} per year`
            : "Billed monthly · cancel anytime";

        return (
          <Card
            key={plan.id}
            className={cn(
              "relative flex h-full flex-col p-7",
              recommended && "border-navy-900 bg-navy-900 text-white shadow-float",
            )}
          >
            {recommended && (
              <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy-950 shadow-card ring-1 ring-slate-200">
                <Star className="h-3.5 w-3.5 fill-brand-500 text-brand-500" aria-hidden />
                Recommended
              </span>
            )}

            <div className="flex items-center justify-between gap-2">
              <h3 className={cn("text-lg font-semibold", recommended ? "text-white" : "text-navy-950")}>{plan.name}</h3>
              {isCurrent && <Badge variant={recommended ? "blue" : "neutral"}>Current plan</Badge>}
            </div>
            <p className={cn("mt-1 text-sm", recommended ? "text-navy-200" : "text-slate-500")}>{plan.tagline}</p>

            <div className="mt-6 flex items-end gap-1.5">
              <span className="text-4xl font-semibold tracking-tight tabular-nums">${price}</span>
              <span className={cn("pb-1 text-sm", recommended ? "text-navy-200" : "text-slate-500")}>/ month</span>
            </div>
            <p className={cn("mt-1 min-h-4 text-xs", recommended ? "text-navy-300" : "text-slate-500")}>{billingNote}</p>

            <ul className="mt-6 space-y-2.5 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                      recommended ? "bg-brand-500/25 text-brand-300" : "bg-brand-50 text-brand-600",
                    )}
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden />
                  </span>
                  <span className={recommended ? "text-navy-50" : "text-slate-700"}>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-8">
              <Button
                full
                size="lg"
                variant={isCurrent ? "secondary" : recommended ? "inverse" : "primary"}
                disabled={isCurrent}
                loading={pendingPlan === plan.id}
                onClick={() => onSelect(plan)}
              >
                {isCurrent ? "Current plan" : (ctaFor?.(plan) ?? plan.cta)}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
