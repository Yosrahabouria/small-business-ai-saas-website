import { useState, type FormEvent } from "react";
import { ArrowRight, Clock, Eye, EyeOff, ShieldCheck, Sparkles, Zap } from "lucide-react";
import abstractNavy from "@/assets/abstract-navy.jpg";
import { Field, Input, Segmented } from "@/components/ui/form";
import { Logo } from "@/components/ui/Logo";
import { useToast } from "@/components/ui/overlays";
import { Alert, Button } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";
import { Link, navigate, useRoute } from "@/lib/router";

const BULLETS = [
  { icon: Zap, title: "Drafts in seconds", text: "Marketing, content, support replies and web copy." },
  { icon: Clock, title: "Hours back every week", text: "Automation blueprints for the repetitive work." },
  { icon: ShieldCheck, title: "Private by design", text: "Your inputs are used only to produce your results." },
];

export function AuthPage({ mode }: { mode: "signin" | "signup" }) {
  const isSignup = mode === "signup";
  const { signIn, signUp, signInWithDemo, mode: authMode } = useAuth();
  const { query } = useRoute();
  const toast = useToast();

  const [form, setForm] = useState({ name: "", email: query.get("email") ?? "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState<"form" | "demo" | null>(null);

  const nextParam = query.get("next");
  const next = nextParam && nextParam.startsWith("/") ? nextParam : "/dashboard";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setLoading("form");
    const result = isSignup ? await signUp(form) : await signIn(form.email, form.password);
    setLoading(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (result.notice) {
      setNotice(result.notice);
      return;
    }
    toast.push({
      variant: "success",
      title: isSignup ? "Account created" : "Welcome back",
      description: "Taking you to your workspace.",
    });
    navigate(next, { replace: true });
  };

  const demo = async () => {
    setError(null);
    setNotice(null);
    setLoading("demo");
    const result = await signInWithDemo();
    setLoading(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.push({
      variant: "info",
      title: "Signed in to the demo account",
      description: "Sample data is included so you can explore every page.",
    });
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-navy-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img src={abstractNavy} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-linear-to-br from-navy-950/85 via-navy-950/35 to-navy-950/75" aria-hidden />
        <Link to="/" className="relative" aria-label="Back to home">
          <Logo inverse size="lg" />
        </Link>
        <div className="relative max-w-md text-white">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-300">Work Smarter. Grow Faster.</p>
          <h2 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight">
            Six AI tools for the business you run every day.
          </h2>
          <ul className="mt-8 space-y-4">
            {BULLETS.map((bullet) => (
              <li key={bullet.title} className="flex gap-3">
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-300 ring-1 ring-white/10">
                  <bullet.icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold">{bullet.title}</p>
                  <p className="text-sm text-navy-200">{bullet.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-navy-300">
          © {new Date().getFullYear()} Small Business AI ·{" "}
          <Link to="/privacy" className="hover:text-white">
            Privacy
          </Link>{" "}
          ·{" "}
          <Link to="/terms" className="hover:text-white">
            Terms
          </Link>
        </p>
      </aside>

      <main className="flex flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-md animate-fade-up">
          <Link to="/" className="inline-block lg:hidden" aria-label="Back to home">
            <Logo />
          </Link>
          <h1 className="mt-8 text-2xl font-semibold tracking-tight text-navy-950 lg:mt-0">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {isSignup ? "Free to start. No credit card required." : "Sign in to your workspace."}
          </p>

          <Segmented
            ariaLabel="Authentication mode"
            className="mt-6"
            value={mode}
            onChange={(value) => {
              setError(null);
              setNotice(null);
              navigate(value === "signup" ? "/signup" : "/signin");
            }}
            options={[
              { value: "signin", label: "Sign in" },
              { value: "signup", label: "Create account" },
            ]}
          />

          {error && (
            <Alert tone="danger" className="mt-6">
              {error}
            </Alert>
          )}
          {notice && (
            <Alert tone="success" className="mt-6">
              {notice}
            </Alert>
          )}

          <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
            {isSignup && (
              <Field label="Full name" htmlFor="name" required>
                <Input
                  id="name"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </Field>
            )}
            <Field label="Work email" htmlFor="email" required>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@yourbusiness.com"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </Field>
            <Field label="Password" htmlFor="password" required hint={isSignup ? "At least 8 characters." : undefined}>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  className="pr-11"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition-colors hover:text-slate-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
            <Button
              type="submit"
              full
              size="lg"
              loading={loading === "form"}
              disabled={loading !== null}
              iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}
            >
              {isSignup ? "Create account" : "Sign in"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            or
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <Button
            full
            size="lg"
            variant="secondary"
            onClick={demo}
            loading={loading === "demo"}
            disabled={loading !== null || authMode === "supabase"}
            icon={<Sparkles className="h-4 w-4" aria-hidden />}
          >
            Explore with a demo account
          </Button>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
            {authMode === "supabase"
              ? "Authentication is secured by Supabase."
              : "Local demo authentication — accounts live in this browser only. Connect Supabase for production sign-in."}
          </p>
        </div>
      </main>
    </div>
  );
}
