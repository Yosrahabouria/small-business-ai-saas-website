import { Compass } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Container } from "@/components/ui/primitives";
import { Link } from "@/lib/router";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200">
        <Container className="flex h-16 items-center">
          <Link to="/" aria-label="Home">
            <Logo />
          </Link>
        </Container>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md text-center animate-fade-up">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-800 ring-1 ring-navy-100">
            <Compass className="h-7 w-7" strokeWidth={1.75} aria-hidden />
          </div>
          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand-600">404</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-navy-950">We couldn't find that page</h1>
          <p className="mt-3 text-slate-600">The link may be out of date. Head back home or open your dashboard.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button to="/">Back to home</Button>
            <Button to="/dashboard" variant="secondary">
              Open dashboard
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
