import { useMemo } from "react";
import { ArrowRight, ChevronRight, Clock, CreditCard, History, Layers, Plus, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card, EmptyState, IconTile, ProgressBar } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";
import { MINUTES_SAVED_PER_GENERATION, dayLabel, greeting, timeAgo } from "@/lib/format";
import { Link } from "@/lib/router";
import { useStore } from "@/lib/store";
import { getTool, TOOLS } from "@/lib/tools";

export function OverviewPage() {
  const { user } = useAuth();
  const store = useStore();
  const history = store.history;

  const stats = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (13 - index));
      return date;
    });
    const counts = days.map((date) => {
      const start = date.getTime();
      const end = start + 86_400_000;
      return history.filter((generation) => {
        const time = new Date(generation.createdAt).getTime();
        return time >= start && time < end;
      }).length;
    });
    return {
      days,
      counts,
      max: Math.max(1, ...counts),
      total: counts.reduce((sum, count) => sum + count, 0),
    };
  }, [history]);

  const toolsUsed = new Set(history.map((generation) => generation.toolId)).size;
  const hoursSaved = Math.round((history.length * MINUTES_SAVED_PER_GENERATION) / 60 * 10) / 10;
  const recent = history.slice(0, 5);
  const firstName = user?.name.trim().split(/\s+/)[0] || "there";

  return (
    <DashboardShell
      title="Overview"
      description={`${greeting()}, ${firstName}. Here's where things stand.`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-navy-950">{greeting()}, {firstName}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {store.remaining > 0
              ? `You have ${store.remaining} generation${store.remaining === 1 ? "" : "s"} left on the ${store.planInfo.name} plan this month.`
              : `You've reached your monthly limit. Upgrade to keep generating.`}
          </p>
        </div>
        <Link
          to="/dashboard/tools"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 text-sm font-medium text-white transition-colors hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" aria-hidden />
          New generation
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Generations this month</p>
            <IconTile icon={Sparkles} size="sm" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-navy-950 tabular-nums">
            {store.usageCount}
            <span className="text-base font-medium text-slate-400"> / {store.limit}</span>
          </p>
          <ProgressBar value={store.usagePercent} size="sm" tone={store.usagePercent > 85 ? "warning" : "brand"} className="mt-3" />
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Time saved (est.)</p>
            <IconTile icon={Clock} size="sm" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-navy-950 tabular-nums">
            {hoursSaved}
            <span className="text-base font-medium text-slate-400"> hours</span>
          </p>
          <p className="mt-3 text-xs text-slate-500">Based on ~{MINUTES_SAVED_PER_GENERATION} minutes saved per draft.</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Tools used</p>
            <IconTile icon={Layers} size="sm" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-navy-950 tabular-nums">
            {toolsUsed}
            <span className="text-base font-medium text-slate-400"> / {TOOLS.length}</span>
          </p>
          <Link to="/dashboard/tools" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline">
            Try another tool <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Current plan</p>
            <IconTile icon={CreditCard} size="sm" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-navy-950">{store.planInfo.name}</p>
          <Link to="/dashboard/billing" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline">
            {store.plan === "business" ? "Manage billing" : "Upgrade for more"} <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-navy-950">Generations · last 14 days</h3>
              <p className="text-xs text-slate-500">{stats.total} in this period</p>
            </div>
            <Link to="/dashboard/history" className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline">
              View history <ChevronRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
          <div className="mt-5 flex h-44 items-end gap-1.5" role="img" aria-label={`Generations per day over the last 14 days, ${stats.total} total`}>
            {stats.counts.map((count, index) => (
              <div key={index} className="group relative flex h-full flex-1 items-end">
                <div
                  className="w-full rounded-md bg-brand-500/75 transition-colors group-hover:bg-brand-600"
                  style={{ height: `${Math.max(3, (count / stats.max) * 100)}%` }}
                  title={`${dayLabel(stats.days[index])}: ${count}`}
                />
                {index % 2 === 1 && (
                  <span className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-slate-400">
                    {stats.days[index].getDate()}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-7" />
        </Card>

        <Card className="p-5 lg:col-span-5">
          <h3 className="text-base font-semibold text-navy-950">Quick start</h3>
          <p className="text-xs text-slate-500">Jump straight into a tool.</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {TOOLS.map((tool) => (
              <li key={tool.id}>
                <Link
                  to={`/dashboard/tools/${tool.id}`}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200 p-2.5 transition-all hover:border-brand-200 hover:bg-brand-50/40"
                >
                  <IconTile icon={tool.icon} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-950">{tool.name}</p>
                    <p className="truncate text-xs text-slate-500">{tool.short}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-brand-600" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-slate-400" aria-hidden />
            <h3 className="text-base font-semibold text-navy-950">Recent generations</h3>
          </div>
          <Link to="/dashboard/history" className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline">
            See all <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={Sparkles}
            title="No generations yet"
            description="Pick a tool, answer a few questions and your first draft will show up here."
            action={
              <Link to="/dashboard/tools" className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-800">
                <Plus className="h-4 w-4" aria-hidden />
                Choose a tool
              </Link>
            }
          />
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {recent.map((generation) => {
              const tool = getTool(generation.toolId);
              return (
                <li key={generation.id}>
                  <Link to="/dashboard/history" className="flex items-center gap-3 py-3 transition-colors hover:bg-slate-50/60">
                    {tool && <IconTile icon={tool.icon} size="sm" className="bg-slate-50 text-slate-500 ring-slate-200" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-navy-950">{generation.title}</p>
                      <p className="truncate text-xs text-slate-500">
                        {tool?.name} · {timeAgo(generation.createdAt)}
                      </p>
                    </div>
                    {generation.sample && <Badge variant="outline">Sample</Badge>}
                    <Badge variant={generation.source === "ai" ? "success" : "warning"}>
                      {generation.source === "ai" ? "AI" : "Offline template"}
                    </Badge>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </DashboardShell>
  );
}
