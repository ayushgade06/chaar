import Link from "next/link";
import { Logo } from "./logo";
import { ButtonLink } from "./ui";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur supports-[backdrop-filter]:bg-paper/70 no-print">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5">
        <Logo />
        <nav className="hidden items-center gap-5 text-sm text-ink-2 md:flex" aria-label="Main">
          <Link href="/#try" className="hover:text-ink">Try it</Link>
          <Link href="/rules" className="hover:text-ink">The rules</Link>
          <Link href="/manage" className="hover:text-ink">Society dashboard</Link>
          <Link href="/impact" className="hover:text-ink">Impact &amp; model</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ButtonLink href="/collect" size="sm">Collector app</ButtonLink>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line no-print">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm text-ink-2 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-ink-3">
            Supports record-keeping under the Solid Waste Management Rules 2026. Not an official CPCB filing. Built for Arbiter Hacks V1
            (Rethinking Waste track).
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-semibold text-ink">Product</span>
          <Link href="/collect" className="hover:text-ink">Collector app</Link>
          <Link href="/manage" className="hover:text-ink">Society dashboard</Link>
          <Link href="/rules" className="hover:text-ink">Four-stream rules</Link>
          <Link href="/impact" className="hover:text-ink">Impact, model card &amp; eval</Link>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-semibold text-ink">Trust</span>
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <a href="https://github.com/ayushgade06/chaar" className="hover:text-ink">Source (MIT)</a>
          <span className="text-ink-3">Detector trained on TACO (CC BY 4.0)</span>
        </div>
      </div>
    </footer>
  );
}
