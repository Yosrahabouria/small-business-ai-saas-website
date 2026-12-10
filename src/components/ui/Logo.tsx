import { cn } from "@/utils/cn";

export function LogoMark({ className, inverse }: { className?: string; inverse?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8 shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id="sba-logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b3a66" />
          <stop offset="1" stopColor="#0b1f3a" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill={inverse ? "#ffffff" : "url(#sba-logo-gradient)"} />
      <path
        d="M16 5c.7 6.5 4.2 10 11 11-6.8 1-10.3 4.5-11 11-.7-6.5-4.2-10-11-11 6.8-1 10.3-4.5 11-11z"
        fill={inverse ? "#0b1f3a" : "#ffffff"}
      />
      <circle cx="25" cy="7" r="2.2" fill="#3b82f6" />
    </svg>
  );
}

export function Logo({
  className,
  inverse,
  size = "md",
}: {
  className?: string;
  inverse?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const textSize = size === "lg" ? "text-xl" : size === "sm" ? "text-sm" : "text-base";
  const markSize = size === "lg" ? "h-9 w-9" : size === "sm" ? "h-7 w-7" : "h-8 w-8";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark inverse={inverse} className={markSize} />
      <span className={cn("whitespace-nowrap font-semibold tracking-tight", textSize, inverse ? "text-white" : "text-navy-950")}>
        Small Business <span className={inverse ? "text-brand-300" : "text-brand-600"}>AI</span>
      </span>
    </span>
  );
}
