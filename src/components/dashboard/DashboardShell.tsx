import { useEffect, useState, type ReactNode } from "react";
import {
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Avatar, Badge, Button, ProgressBar } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";
import { getIntegrations } from "@/lib/config";
import { Link, navigate, useRoute } from "@/lib/router";
import { useStore } from "@/lib/store";
import { cn } from "@/utils/cn";

export const DASH_NAV: Array<{ to: string; label: string; icon: LucideIcon; exact?: boolean }> = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/tools", label: "AI Tools", icon: Sparkles },
  { to: "/dashboard/history", label: "History", icon: History },
  { to: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

interface ShellProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function DashboardShell({ title, description, actions, children }: ShellProps) {
  const { path } = useRoute();
  const { user, signOut, isDemo } = useAuth();
  const store = useStore();
  const [open, setOpen] = useState(false);
  const ai = getIntegrations().find((integration) => integration.id === "ai");

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [path]);

  const leave = async (target: string) => {
    await signOut();
    navigate(target, { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col p-4">
      <div className="flex items-center justify-between px-2 py-1">
        <Link to="/" aria-label="Back to website">
          <Logo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="mt-6 space-y-0.5" aria-label="Dashboard">
        {DASH_NAV.map((item) => {
          const active = item.exact ? path === item.to : path.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                active ? "bg-navy-50 text-navy-950" : "text-slate-600 hover:bg-slate-100 hover:text-navy-950",
              )}
            >
              <item.icon className={cn("h-4 w-4", active ? "text-brand-600" : "text-slate-400")} aria-hidden />
              {item.label}
              {item.to === "/dashboard/history" && store.history.length > 0 && (
                <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                  {store.history.length}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <div className="rounded-xl border border-slate-200 bg-canvas p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-navy-950">{store.planInfo.name} plan</p>
            <Badge variant="neutral">{store.limit} / mo</Badge>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>{store.usageCount} used</span>
            <span>{store.remaining} left</span>
          </div>
          <ProgressBar value={store.usagePercent} size="sm" tone={store.usagePercent > 85 ? "warning" : "brand"} className="mt-1.5" />
          {store.plan !== "business" && (
            <Link
              to="/dashboard/billing"
              className="mt-3 block rounded-lg bg-navy-900 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-navy-800"
            >
              Upgrade plan
            </Link>
          )}
        </div>

        {user && (
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-navy-950">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => leave("/")}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-slate-200 bg-white lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-navy-950/45 animate-fade-in" onClick={() => setOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-float animate-fade-in">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-semibold text-navy-950">{title}</h1>
              {description && <p className="hidden truncate text-sm text-slate-500 sm:block">{description}</p>}
            </div>
            {ai && (
              <Link
                to="/dashboard/settings"
                title={ai.detail}
                className={cn(
                  "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:inline-flex",
                  ai.state === "connected"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", ai.state === "connected" ? "bg-emerald-500" : "bg-amber-500")} aria-hidden />
                {ai.state === "connected" ? "AI connected" : "Offline templates"}
              </Link>
            )}
            {actions}
            {path !== "/dashboard/tools" && (
              <Button to="/dashboard/tools" size="sm" icon={<Plus className="h-4 w-4" aria-hidden />} className="hidden sm:inline-flex">
                New generation
              </Button>
            )}
            {user && (
              <Link to="/dashboard/settings" className="lg:hidden" aria-label="Account settings">
                <Avatar name={user.name} />
              </Link>
            )}
          </div>
        </header>

        {isDemo && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 sm:px-6 lg:px-8">
            You're exploring a local demo account with sample data.{" "}
            <button type="button" onClick={() => leave("/signup")} className="font-semibold underline underline-offset-2 hover:no-underline">
              Create your own account
            </button>{" "}
            to keep your work.
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
