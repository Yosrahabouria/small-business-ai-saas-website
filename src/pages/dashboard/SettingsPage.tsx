import { useState } from "react";
import { AlertTriangle, CheckCircle2, KeyRound, LogOut, Plug, RefreshCw, Save, ShieldCheck, User } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Field, Input, Select } from "@/components/ui/form";
import { ConfirmDialog, useToast } from "@/components/ui/overlays";
import { Alert, Badge, Button, Card, IconTile } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";
import { getConfig, getIntegrations, getLockedKeys, isHttpUrl, saveConfig, type IntegrationConfig } from "@/lib/config";
import { PLANS } from "@/lib/plans";
import { navigate } from "@/lib/router";
import { useStore } from "@/lib/store";
import type { PlanId } from "@/lib/types";
import { cn } from "@/utils/cn";

const STATE_BADGE: Record<string, { variant: "success" | "warning" | "neutral"; label: string }> = {
  connected: { variant: "success", label: "Configured" },
  "not-configured": { variant: "warning", label: "Setup required" },
  local: { variant: "neutral", label: "Local demo mode" },
};

export function SettingsPage() {
  const { user, updateName, changePassword, deleteAccount, mode: authMode } = useAuth();
  const store = useStore();
  const toast = useToast();

  const [name, setName] = useState(user?.name ?? "");
  const [savingName, setSavingName] = useState(false);

  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [config, setConfig] = useState<IntegrationConfig>(() => getConfig());
  const [configError, setConfigError] = useState<string | null>(null);
  const locked = getLockedKeys();
  const integrations = getIntegrations();

  const [demoPlan, setDemoPlan] = useState<PlanId>(store.plan);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const saveName = async () => {
    setSavingName(true);
    const result = await updateName(name);
    setSavingName(false);
    toast.push(result.ok ? { variant: "success", title: "Profile updated" } : { variant: "error", title: "Couldn't save", description: result.error });
  };

  const savePassword = async () => {
    setPasswordError(null);
    if (passwords.next !== passwords.confirm) {
      setPasswordError("New passwords don't match.");
      return;
    }
    setSavingPassword(true);
    const result = await changePassword(passwords.current, passwords.next);
    setSavingPassword(false);
    if (result.ok) {
      setPasswords({ current: "", next: "", confirm: "" });
      toast.push({ variant: "success", title: "Password changed" });
    } else {
      setPasswordError(result.error);
    }
  };

  const saveIntegrations = () => {
    setConfigError(null);
    const cleaned: IntegrationConfig = {
      supabaseUrl: config.supabaseUrl.trim().replace(/\/$/, ""),
      supabaseAnonKey: config.supabaseAnonKey.trim(),
      aiEndpoint: config.aiEndpoint.trim().replace(/\/$/, ""),
      billingEndpoint: config.billingEndpoint.trim().replace(/\/$/, ""),
    };
    if ((cleaned.supabaseUrl && !isHttpUrl(cleaned.supabaseUrl)) || (cleaned.aiEndpoint && !isHttpUrl(cleaned.aiEndpoint)) || (cleaned.billingEndpoint && !isHttpUrl(cleaned.billingEndpoint))) {
      setConfigError("Endpoints must be full URLs starting with https:// (or http:// for local development).");
      return;
    }
    if ((cleaned.supabaseUrl && !cleaned.supabaseAnonKey) || (!cleaned.supabaseUrl && cleaned.supabaseAnonKey)) {
      setConfigError("Supabase URL and anon key are both required to enable hosted authentication.");
      return;
    }
    saveConfig(cleaned);
    setConfig(cleaned);
    toast.push({ variant: "success", title: "Integration settings saved", description: "Reload the page to apply them." });
  };

  const removeAccount = async () => {
    setDeleting(true);
    await deleteAccount();
    setDeleting(false);
    setConfirmDelete(false);
    toast.push({ variant: "info", title: "Account deleted", description: "Your account and workspace data were removed." });
    navigate("/", { replace: true });
  };

  return (
    <DashboardShell title="Settings" description="Profile, security, integrations and workspace data.">
      <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Settings</h2>
      <p className="mt-1 text-sm text-slate-500">Changes are saved to {user?.email}.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="p-6">
            <SectionTitle icon={User} title="Profile" text="How you appear across the workspace." />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="settings-name">
                <Input id="settings-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
              </Field>
              <Field label="Email" htmlFor="settings-email" hint={authMode === "local" ? "Email changes require Supabase Auth." : "Managed by Supabase Auth."}>
                <Input id="settings-email" value={user?.email ?? ""} disabled readOnly />
              </Field>
            </div>
            <div className="mt-5 flex justify-end">
              <Button onClick={() => void saveName()} loading={savingName} icon={<Save className="h-4 w-4" aria-hidden />} disabled={!name.trim() || name.trim() === user?.name}>
                Save changes
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <SectionTitle icon={KeyRound} title="Password" text="Use at least 8 characters." />
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Field label="Current password" htmlFor="pw-current">
                <Input id="pw-current" type="password" autoComplete="current-password" value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} />
              </Field>
              <Field label="New password" htmlFor="pw-next">
                <Input id="pw-next" type="password" autoComplete="new-password" value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} />
              </Field>
              <Field label="Confirm new password" htmlFor="pw-confirm">
                <Input id="pw-confirm" type="password" autoComplete="new-password" value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} />
              </Field>
            </div>
            {passwordError && <Alert tone="danger" className="mt-4">{passwordError}</Alert>}
            <div className="mt-5 flex justify-end">
              <Button
                variant="secondary"
                onClick={() => void savePassword()}
                loading={savingPassword}
                disabled={!passwords.current || !passwords.next || !passwords.confirm}
                icon={<ShieldCheck className="h-4 w-4" aria-hidden />}
              >
                Update password
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <SectionTitle icon={Plug} title="Integrations" text="Where authentication, AI generation and payments are handled." />
            <ul className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
              {integrations.map((integration) => {
                const badge = STATE_BADGE[integration.state];
                return (
                  <li key={integration.id} className="flex gap-3 p-4">
                    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", integration.state === "connected" ? "bg-emerald-500" : integration.state === "local" ? "bg-slate-300" : "bg-amber-500")} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-navy-950">{integration.label}</p>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <p className="mt-0.5 text-sm text-slate-700">{integration.summary}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">{integration.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Supabase project URL" htmlFor="cfg-supabase-url" hint={locked.includes("supabaseUrl") ? "Set via environment — locked." : "e.g. https://<ref>.supabase.co"}>
                <Input id="cfg-supabase-url" value={config.supabaseUrl} disabled={locked.includes("supabaseUrl")} onChange={(event) => setConfig({ ...config, supabaseUrl: event.target.value })} placeholder="https://your-project.supabase.co" />
              </Field>
              <Field label="Supabase anon (public) key" htmlFor="cfg-supabase-key" hint={locked.includes("supabaseAnonKey") ? "Set via environment — locked." : "Public key only — never the service role key."}>
                <Input id="cfg-supabase-key" value={config.supabaseAnonKey} disabled={locked.includes("supabaseAnonKey")} onChange={(event) => setConfig({ ...config, supabaseAnonKey: event.target.value })} placeholder="eyJhbGciOi…" />
              </Field>
              <Field label="AI endpoint (server function)" htmlFor="cfg-ai" hint={locked.includes("aiEndpoint") ? "Set via environment — locked." : "Holds the provider key; called with your session token."}>
                <Input id="cfg-ai" value={config.aiEndpoint} disabled={locked.includes("aiEndpoint")} onChange={(event) => setConfig({ ...config, aiEndpoint: event.target.value })} placeholder="https://<ref>.supabase.co/functions/v1/generate" />
              </Field>
              <Field label="Stripe checkout endpoint" htmlFor="cfg-billing" hint={locked.includes("billingEndpoint") ? "Set via environment — locked." : "Creates Checkout Sessions server-side."}>
                <Input id="cfg-billing" value={config.billingEndpoint} disabled={locked.includes("billingEndpoint")} onChange={(event) => setConfig({ ...config, billingEndpoint: event.target.value })} placeholder="https://<ref>.supabase.co/functions/v1/stripe-checkout" />
              </Field>
            </div>
            {configError && <Alert tone="danger" className="mt-4">{configError}</Alert>}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <a href="#/setup" className="text-sm font-medium text-brand-700 hover:underline">
                Read the setup guide
              </a>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => window.location.reload()} icon={<RefreshCw className="h-4 w-4" aria-hidden />}>
                  Reload to apply
                </Button>
                <Button onClick={saveIntegrations} icon={<Save className="h-4 w-4" aria-hidden />}>
                  Save
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card className="p-6">
            <SectionTitle icon={CheckCircle2} title="Plan (demo utilities)" text="Switch plan without payment to test the upgrade flow. No transaction is created." />
            <Field label="Plan" htmlFor="demo-plan" className="mt-5">
              <Select id="demo-plan" value={demoPlan} onChange={(event) => setDemoPlan(event.target.value as PlanId)}>
                {PLANS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — {item.limit} generations / month
                  </option>
                ))}
              </Select>
            </Field>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-slate-500">Current: {store.planInfo.name}</p>
              <Button variant="secondary" size="sm" disabled={demoPlan === store.plan} onClick={() => { store.setPlan(demoPlan, store.cycle); toast.push({ variant: "info", title: `${PLANS.find((p) => p.id === demoPlan)?.name} plan activated (demo)` }); }}>
                Apply plan
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <SectionTitle icon={LogOut} title="Session" text="Sign out of this browser." />
            <SignOutButton />
          </Card>

          <Card className="border-rose-200 p-6">
            <SectionTitle icon={AlertTriangle} title="Danger zone" text="Permanently delete your account, workspace data and history." tone="danger" />
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              {authMode === "local"
                ? "This removes the account and its data from this browser. This cannot be undone."
                : "This deletes your Supabase account. Associated rows are removed by cascade. This cannot be undone."}
            </div>
            <Button variant="danger" className="mt-4" onClick={() => setConfirmDelete(true)} icon={<AlertTriangle className="h-4 w-4" aria-hidden />}>
              Delete account
            </Button>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void removeAccount()}
        title="Delete your account?"
        description="All generations, history and workspace settings will be removed permanently."
        confirmLabel="Delete everything"
        danger
        loading={deleting}
      />
    </DashboardShell>
  );
}

function SignOutButton() {
  const { signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant="secondary"
      className="mt-5"
      loading={loading}
      onClick={async () => {
        setLoading(true);
        await signOut();
        navigate("/", { replace: true });
      }}
      icon={<LogOut className="h-4 w-4" aria-hidden />}
    >
      Sign out
    </Button>
  );
}

function SectionTitle({ icon, title, text, tone }: { icon: typeof User; title: string; text: string; tone?: "danger" }) {
  return (
    <div className="flex items-start gap-3">
      <IconTile icon={icon} size="sm" className={tone === "danger" ? "bg-rose-50 text-rose-600 ring-rose-100" : undefined} />
      <div>
        <h3 className="text-base font-semibold text-navy-950">{title}</h3>
        <p className="text-sm text-slate-500">{text}</p>
      </div>
    </div>
  );
}
