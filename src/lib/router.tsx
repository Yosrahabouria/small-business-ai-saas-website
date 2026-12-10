import {
  createContext,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";

/**
 * Tiny hash router. The build ships as a single static HTML file, so hash
 * routes keep deep links (e.g. #/dashboard/tools/marketing) working without
 * server rewrites.
 */
export interface RouteState {
  path: string;
  query: URLSearchParams;
}

const HOME: RouteState = { path: "/", query: new URLSearchParams() };

function readHash(): RouteState {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart = "/", queryPart = ""] = raw.split("?");
  let path = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return { path: path || "/", query: new URLSearchParams(queryPart) };
}

export function navigate(to: string, options?: { replace?: boolean }): void {
  const target = `#${to.startsWith("/") ? to : `/${to}`}`;
  if (window.location.hash === target) return;
  if (options?.replace) {
    window.location.replace(target);
  } else {
    window.location.hash = target;
  }
}

export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

const RouteContext = createContext<RouteState>(HOME);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteState>(readHash);

  useEffect(() => {
    const onChange = () => setRoute(readHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return <RouteContext.Provider value={route}>{children}</RouteContext.Provider>;
}

export function useRoute(): RouteState {
  return useContext(RouteContext);
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  children: ReactNode;
}

export function Link({ to, children, ...rest }: LinkProps) {
  return (
    <a href={`#${to}`} {...rest}>
      {children}
    </a>
  );
}

/** Redirects once the route is stable; renders nothing meanwhile. */
export function Redirect({ to }: { to: string }) {
  useEffect(() => {
    navigate(to, { replace: true });
  }, [to]);
  return null;
}
