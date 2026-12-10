import { useEffect } from "react";
import { Logo } from "@/components/ui/Logo";
import { Spinner } from "@/components/ui/primitives";
import { ToastProvider } from "@/components/ui/overlays";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Redirect, RouterProvider, useRoute } from "@/lib/router";
import { StoreProvider } from "@/lib/store";
import { AuthPage } from "@/pages/AuthPage";
import { LANDING_PATHS, Landing } from "@/pages/Landing";
import { NotFoundPage } from "@/pages/NotFound";
import { PrivacyPage, SetupPage, TermsPage } from "@/pages/InfoPages";
import { DashboardRouter } from "@/pages/dashboard";

const BASE_TITLE = "Small Business AI";

const TITLES: Record<string, string> = {
  "/": `${BASE_TITLE} — Work Smarter. Grow Faster.`,
  "/signin": `Sign in · ${BASE_TITLE}`,
  "/signup": `Create account · ${BASE_TITLE}`,
  "/dashboard": `Overview · ${BASE_TITLE}`,
  "/dashboard/tools": `AI tools · ${BASE_TITLE}`,
  "/dashboard/history": `History · ${BASE_TITLE}`,
  "/dashboard/billing": `Billing · ${BASE_TITLE}`,
  "/dashboard/settings": `Settings · ${BASE_TITLE}`,
  "/privacy": `Privacy Policy · ${BASE_TITLE}`,
  "/terms": `Terms of Service · ${BASE_TITLE}`,
  "/setup": `Setup requirements · ${BASE_TITLE}`,
};

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <Logo size="lg" />
        <Spinner />
      </div>
    </div>
  );
}

function Root() {
  const { path } = useRoute();
  const { status, user } = useAuth();

  useEffect(() => {
    document.title = TITLES[path] ?? (path.startsWith("/dashboard/tools/") ? `AI tool · ${BASE_TITLE}` : `${BASE_TITLE} — Work Smarter. Grow Faster.`);
  }, [path]);

  if (status === "loading") return <Splash />;

  if (LANDING_PATHS.has(path)) return <Landing />;

  if (path === "/signin" || path === "/signup") {
    return user ? <Redirect to="/dashboard" /> : <AuthPage mode={path === "/signup" ? "signup" : "signin"} />;
  }

  if (path === "/dashboard" || path.startsWith("/dashboard/")) {
    if (!user) return <Redirect to={`/signin?next=${encodeURIComponent(path)}`} />;
    return (
      <ErrorBoundary key={path} title="This page hit an error">
        <DashboardRouter path={path} />
      </ErrorBoundary>
    );
  }

  if (path === "/privacy") return <PrivacyPage />;
  if (path === "/terms") return <TermsPage />;
  if (path === "/setup") return <SetupPage />;

  return <NotFoundPage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider>
        <ToastProvider>
          <AuthProvider>
            <StoreProvider>
              <Root />
            </StoreProvider>
          </AuthProvider>
        </ToastProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}
