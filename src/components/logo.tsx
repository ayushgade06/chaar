import Link from "next/link";

/** The mark: a disc in four quarter-segments, one per stream; special care carries the hazard stripe. */
export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <pattern id="hz" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="4" height="4" fill="#f2c230" />
          <rect width="2" height="4" fill="#14161a" />
        </pattern>
      </defs>
      <path d="M16 16V2a14 14 0 0 0-14 14z" fill="#2e9e5b" />
      <path d="M16 16V2a14 14 0 0 1 14 14z" fill="#2f6fdb" />
      <path d="M16 16h14a14 14 0 0 1-14 14z" fill="#d64545" />
      <path d="M16 16h-14a14 14 0 0 0 14 14z" fill="url(#hz)" />
      <circle cx="16" cy="16" r="4.2" fill="#f7f5ef" />
    </svg>
  );
}

export function Logo({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-2 ${className}`} aria-label="Chaar home">
      <Mark />
      <span className="font-display text-[19px] font-bold tracking-tight" style={{ fontStretch: "112%" }}>
        Chaar
      </span>
      <span lang="mr" className="text-ink-3 text-sm">
        चार
      </span>
    </Link>
  );
}
