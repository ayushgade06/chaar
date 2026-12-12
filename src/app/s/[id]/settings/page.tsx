import type { Metadata } from "next";
import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import { ManagerShell } from "@/components/manage/shell";
import { SetupForms } from "@/components/manage/setup-forms";
import { Card, Skeleton } from "@/components/ui";
import { getDb, schema as s } from "@/lib/db";
import { managerSociety } from "@/lib/manager-page";

export const metadata: Metadata = { title: "Setup" };

export default function Page(props: PageProps<"/s/[id]/settings">) {
  return <Suspense fallback={<div className="mx-auto w-full max-w-6xl p-5"><Skeleton className="h-96" /></div>}><Settings {...props} /></Suspense>;
}

async function Settings({ params }: PageProps<"/s/[id]/settings">) {
  const { id } = await params;
  const soc = await managerSociety(id, `/s/${id}/settings`);
  const collectors = await getDb().select({ id: s.collectors.id, displayName: s.collectors.displayName })
    .from(s.collectors).where(eq(s.collectors.societyId, id)).orderBy(asc(s.collectors.displayName));
  return (
    <ManagerShell societyId={id} name={soc.name} isDemo={soc.isDemo} active="settings">
      <h1 className="font-display text-3xl font-extrabold tracking-tight" style={{ fontStretch: "104%" }}>Setup</h1>
      <p className="mt-1 text-ink-2">Add flats and collectors. Every new flat gets a private 128-bit QR link.</p>
      <SetupForms societyId={id} />
      <Card className="mt-6 p-5">
        <h2 className="font-semibold">Collectors</h2>
        <ul className="mt-2 flex flex-wrap gap-2">{collectors.map((c) => <li key={c.id} className="rounded-full bg-paper-2 px-3 py-1 text-sm ring-1 ring-line">{c.displayName}</li>)}</ul>
        {!collectors.length && <p className="mt-2 text-sm text-ink-3">No collectors yet.</p>}
      </Card>
    </ManagerShell>
  );
}
