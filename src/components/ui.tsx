import { Loader2 } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg" | "xl";

const V: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-ink/88 active:bg-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.35)]",
  secondary: "bg-paper-2 text-ink hover:bg-paper-3 active:bg-paper-3 ring-1 ring-inset ring-line",
  outline: "bg-transparent text-ink ring-1 ring-inset ring-ink/25 hover:ring-ink/50 hover:bg-paper-2",
  ghost: "bg-transparent text-ink-2 hover:text-ink hover:bg-paper-2",
  danger: "bg-sanitary text-white hover:bg-sanitary/90 shadow-[inset_0_-2px_0_rgb(0_0_0/0.25)]",
};
const S: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5 rounded-md",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-12 px-5 text-base gap-2 rounded-lg",
  xl: "h-16 px-6 text-lg gap-3 rounded-xl",
};

export const buttonClass = (variant: Variant = "primary", size: Size = "md", extra = "") =>
  `inline-flex select-none items-center justify-center font-semibold whitespace-nowrap transition-[background,box-shadow,transform,color] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 ${V[variant]} ${S[size]} ${extra}`;

export function Button({
  variant = "primary", size = "md", loading, children, className = "", disabled, ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button {...rest} disabled={disabled || loading} aria-busy={loading || undefined} className={buttonClass(variant, size, className)}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant = "primary", size = "md", className = "", ...rest }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link {...rest} className={buttonClass(variant, size, className)} />;
}

export function Card({ className = "", children, ...rest }: ComponentProps<"div">) {
  return (
    <div {...rest} className={`rounded-[10px] bg-white/70 ring-1 ring-line shadow-card ${className}`}>
      {children}
    </div>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3 ${className}`}>{children}</div>;
}

export function Pill({ children, tone = "neutral", className = "" }: { children: ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" | "info"; className?: string }) {
  const t = {
    neutral: "bg-paper-2 text-ink-2 ring-line",
    ok: "bg-wet-soft text-wet ring-wet/25",
    warn: "bg-special-soft text-[#7a5b00] ring-special/40",
    bad: "bg-sanitary-soft text-sanitary ring-sanitary/25",
    info: "bg-dry-soft text-dry ring-dry/25",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${t} ${className}`}>{children}</span>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-paper-3/70 ${className}`} />;
}

export function SyntheticBanner({ className = "" }: { className?: string }) {
  return (
    <div className={`hazard-soft flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-2 ring-1 ring-inset ring-special/50 ${className}`}>
      <span className="rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-special">SYNTHETIC</span>
      Demo society with generated data for illustration. It is not pilot evidence.
    </div>
  );
}

export const inr = (n: number) => `₹${n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString("en-IN")}`;
export const pct = (n: number | null | undefined) => (n == null ? "—" : `${Math.round(n)}%`);
