import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import { initials } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "danger" | "inverse" | "outline-light";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-navy-900 text-white shadow-sm hover:bg-navy-800 active:bg-navy-950",
  accent: "bg-brand-600 text-white shadow-sm hover:bg-brand-700 active:bg-brand-700",
  secondary:
    "border border-slate-200 bg-white text-slate-800 shadow-card hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100",
  ghost: "text-slate-700 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200",
  danger: "bg-rose-600 text-white shadow-sm hover:bg-rose-700",
  inverse: "bg-white text-navy-900 shadow-sm hover:bg-navy-50",
  "outline-light": "border border-white/25 bg-white/5 text-white hover:bg-white/10 active:bg-white/15",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 rounded-lg px-3.5 text-sm",
  md: "h-11 gap-2 rounded-lg px-5 text-sm",
  lg: "h-12 gap-2 rounded-xl px-6 text-base",
};

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Hash route destination — renders an anchor. */
  to?: string;
  href?: string;
  external?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  full?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    to,
    href,
    external,
    icon,
    iconRight,
    full,
    className,
    children,
    disabled,
    type = "button",
    onClick,
    "aria-label": ariaLabel,
    title,
    id,
  },
  ref,
) {
  const classes = cn(
    "inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    VARIANTS[variant],
    SIZES[size],
    full && "w-full",
    className,
  );
  const inner = (
    <>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
      {!loading && iconRight}
    </>
  );
  const shared = { id, title, "aria-label": ariaLabel };

  if (to) {
    return (
      <a
        href={`#${to}`}
        className={classes}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (event: MouseEvent<HTMLElement>) => event.preventDefault() : onClick}
        {...shared}
      >
        {inner}
      </a>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} {...shared}>
        {inner}
      </a>
    );
  }
  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} onClick={onClick} {...shared}>
      {inner}
    </button>
  );
});

/* ------------------------------------------------------------------ */
/* Badge / Card / Container                                            */
/* ------------------------------------------------------------------ */

export type BadgeVariant = "neutral" | "blue" | "navy" | "success" | "warning" | "danger" | "outline";

const BADGES: Record<BadgeVariant, string> = {
  neutral: "bg-slate-100 text-slate-700",
  blue: "bg-brand-50 text-brand-700 ring-1 ring-brand-100",
  navy: "bg-navy-900 text-white",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  warning: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
  danger: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
  outline: "border border-slate-200 bg-white text-slate-600",
};

export function Badge({
  variant = "neutral",
  dot,
  pulse,
  className,
  children,
}: {
  variant?: BadgeVariant;
  dot?: boolean;
  pulse?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium",
        BADGES[variant],
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full bg-current", pulse && "animate-pulse")} aria-hidden />}
      {children}
    </span>
  );
}

export function Card({
  className,
  hover,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white shadow-card",
        hover && "transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-raised",
        className,
      )}
      {...rest}
    />
  );
}

export function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...rest} />;
}

/* ------------------------------------------------------------------ */
/* Typography helpers                                                  */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">{eyebrow}</p>
      )}
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-navy-950 text-balance sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-lg leading-relaxed text-slate-600">{description}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const TILE_SIZES = {
  sm: "h-9 w-9 rounded-lg [&>svg]:h-4 [&>svg]:w-4",
  md: "h-11 w-11 rounded-xl [&>svg]:h-5 [&>svg]:w-5",
  lg: "h-14 w-14 rounded-2xl [&>svg]:h-7 [&>svg]:w-7",
};

export function IconTile({
  icon: Icon,
  className,
  size = "md",
}: {
  icon: LucideIcon;
  className?: string;
  size?: keyof typeof TILE_SIZES;
}) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-brand-50 text-brand-600 ring-1 ring-brand-100",
        TILE_SIZES[size],
        className,
      )}
    >
      <Icon strokeWidth={1.75} aria-hidden />
    </div>
  );
}

export function ProgressBar({
  value,
  tone = "brand",
  size = "md",
  className,
}: {
  value: number;
  tone?: "brand" | "navy" | "warning" | "success";
  size?: "sm" | "md";
  className?: string;
}) {
  const tones = { brand: "bg-brand-600", navy: "bg-navy-800", warning: "bg-amber-500", success: "bg-emerald-500" };
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn("w-full overflow-hidden rounded-full bg-slate-100", size === "sm" ? "h-1.5" : "h-2", className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500", tones[tone])} style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin text-brand-600", className)} aria-label="Loading" />;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center",
        className,
      )}
    >
      {Icon && <IconTile icon={Icon} className="bg-slate-50 text-slate-400 ring-slate-200" />}
      <h3 className="mt-4 text-base font-semibold text-navy-950">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white",
        className,
      )}
      aria-hidden
    >
      {initials(name) || "U"}
    </span>
  );
}

export function Alert({
  tone = "info",
  icon,
  title,
  children,
  className,
}: {
  tone?: "info" | "warning" | "danger" | "success";
  icon?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const tones = {
    info: "border-brand-100 bg-brand-50 text-brand-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    danger: "border-rose-200 bg-rose-50 text-rose-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  };
  return (
    <div className={cn("flex gap-3 rounded-xl border px-4 py-3 text-sm", tones[tone], className)} role={tone === "danger" ? "alert" : undefined}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5", "leading-relaxed opacity-90")}>{children}</div>}
      </div>
    </div>
  );
}
