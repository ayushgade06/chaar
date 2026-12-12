"use client";
import { useEffect } from "react";
import { Mark } from "@/components/logo";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="max-w-sm text-center">
        <Mark size={44} className="mx-auto" />
        <h1 className="mt-5 font-display text-3xl font-extrabold">Something spilled.</h1>
        <p className="mt-2 text-ink-2">We couldn&apos;t load this page. Your scans are safe — anything taken offline stays queued on the phone.</p>
        {error.digest && <p className="mt-2 font-mono text-xs text-ink-3">ref {error.digest}</p>}
        <button onClick={reset} className="mt-6 inline-flex h-11 items-center rounded-lg bg-ink px-5 font-semibold text-paper hover:bg-ink-2">Try again</button>
      </div>
    </main>
  );
}
