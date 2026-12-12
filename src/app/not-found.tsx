import Link from "next/link";
import { Mark } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="max-w-sm text-center">
        <Mark size={44} className="mx-auto" />
        <h1 className="mt-5 font-display text-3xl font-extrabold">Wrong bin.</h1>
        <p className="mt-2 text-ink-2">This page doesn&apos;t exist. If you scanned a door card, the link may have been mistyped or the flat removed — ask your society manager.</p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-lg bg-ink px-5 font-semibold text-paper hover:bg-ink-2">Go home</Link>
      </div>
    </main>
  );
}
