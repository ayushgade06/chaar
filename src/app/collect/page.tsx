import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectorApp } from "@/components/collect/collector-app";
import { CollectorLogin } from "@/components/collect/collector-login";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Collector" };

export default function CollectPage() {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center text-ink-3">Loading…</div>}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  const s = await getSession();
  if (s?.role === "collector" && s.societyId) return <CollectorApp name={s.name} societyId={s.societyId} />;
  return <CollectorLogin />;
}
