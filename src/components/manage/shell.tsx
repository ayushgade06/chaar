import Link from "next/link";
import { Logo } from "../logo";
import { SyntheticBanner } from "../ui";
import { SignOut } from "./sign-out";

export function ManagerShell({ societyId, name, isDemo, active, children }: { societyId: string; name: string; isDemo: boolean; active: "dashboard" | "flats" | "report" | "settings"; children: React.ReactNode }) {
  const tabs = [
    ["dashboard", "Dashboard", `/s/${societyId}`],
    ["flats", "Flats & door cards", `/s/${societyId}/flats`],
    ["report", "Monthly report", `/s/${societyId}/report`],
    ["settings", "Setup", `/s/${societyId}/settings`],
  ] as const;
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-paper no-print">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-5">
          <Logo />
          <span className="hidden h-5 w-px bg-line sm:block" />
          <span className="hidden truncate text-sm font-semibold sm:block">{name}</span>
          <div className="ml-auto"><SignOut /></div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3" aria-label="Society">
          {tabs.map(([k, label, href]) => (
            <Link key={k} href={href} aria-current={active === k ? "page" : undefined}
              className={`relative whitespace-nowrap px-3 py-2.5 text-sm font-medium ${active === k ? "text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-ink" : "text-ink-3 hover:text-ink"}`}>
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl px-5 py-6">
        {isDemo && <SyntheticBanner className="mb-5 no-print" />}
        {children}
      </main>
    </div>
  );
}
