import { useEffect, useState, type MouseEvent } from "react";
import { LayoutDashboard, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Container } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";
import { Link, scrollToSection, useRoute } from "@/lib/router";
import { cn } from "@/utils/cn";

interface NavItem {
  label: string;
  to: string;
  section: string | null;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/", section: null },
  { label: "Features", to: "/features", section: "features" },
  { label: "Solutions", to: "/solutions", section: "solutions" },
  { label: "Pricing", to: "/pricing", section: "pricing" },
  { label: "About", to: "/about", section: "about" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { path } = useRoute();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (item: NavItem) => (item.section ? path === item.to : path === "/");

  const handleNav = (item: NavItem) => (event: MouseEvent<HTMLElement>) => {
    setOpen(false);
    if (path !== item.to) return;
    event.preventDefault();
    if (item.section) scrollToSection(item.section);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-200",
        scrolled || open ? "border-slate-200/80 bg-white/85 backdrop-blur-md" : "border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Small Business AI — home" onClick={handleNav(NAV_ITEMS[0])}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={handleNav(item)}
              aria-current={isActive(item) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                isActive(item) ? "bg-slate-100 text-navy-950" : "text-slate-600 hover:bg-slate-100/70 hover:text-navy-950",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <Button to="/dashboard" size="sm" variant="secondary" icon={<LayoutDashboard className="h-4 w-4" aria-hidden />}>
              Dashboard
            </Button>
          ) : (
            <>
              <Button to="/signin" size="sm" variant="ghost">
                Sign In
              </Button>
              <Button to="/signup" size="sm">
                Get Started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      {open && (
        <div id="mobile-nav" className="border-t border-slate-200 bg-white px-4 pb-6 pt-3 animate-fade-in md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={handleNav(item)}
                className={cn(
                  "rounded-lg px-3 py-3 text-base font-medium",
                  isActive(item) ? "bg-slate-100 text-navy-950" : "text-slate-700 hover:bg-slate-50",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {user ? (
              <Button to="/dashboard" full>
                Open dashboard
              </Button>
            ) : (
              <>
                <Button to="/signup" full>
                  Get Started
                </Button>
                <Button to="/signin" full variant="secondary">
                  Sign In
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
