import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { sql } from "drizzle-orm";
import { ArrowUpRight, Download } from "lucide-react";
import { CreateSociety } from "@/components/manage/create-society";
import { Logo } from "@/components/logo";
import { SignOut } from "@/components/manage/sign-out";
import { Card, Skeleton } from "@/components/ui";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return <Suspense fallback={<div className="mx-auto w-full max-w-5xl p-5"><Skeleton className="h-96" /></div>}><Admin /></Suspense>;
}

async function Admin() {
  const s = await getSession();
  if (s?.role !== "superadmin") redirect("/manage?next=/admin");
  const r = (await getDb().execute(sql`
    select so.id, so.name, so.city, so.is_demo, count(distinct h.id)::int as flats,
           (select count(*)::int from scans sc join households h2 on h2.id = sc.household_id where h2.society_id = so.id) as scans
    from societies so left join households h on h.society_id = so.id group by so.id order by so.created_at`)) as unknown;
  const rows = (Array.isArray(r) ? r : (r as { rows: unknown[] }).rows) as { id: string; name: string; city: string; is_demo: boolean; flats: number; scans: number }[];

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line"><div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-5"><Logo /><span className="text-sm text-ink-3">Platform admin</span><div className="ml-auto"><SignOut /></div></div></header>
      <main className="mx-auto w-full max-w-5xl px-5 py-8">
        <h1 className="font-display text-3xl font-extrabold">Societies</h1>
        <Card className="mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-left text-xs text-ink-3"><tr><th className="px-4 py-2.5 font-medium">Society</th><th className="font-medium">City</th><th className="font-medium">Flats</th><th className="font-medium">Scans</th><th /></tr></thead>
            <tbody className="divide-y divide-line/70">
              {rows.map((x) => (
                <tr key={x.id}>
                  <td className="px-4 py-2.5 font-semibold">{x.name}{x.is_demo && <span className="ml-2 rounded bg-special-soft px-1.5 py-0.5 text-[10px] font-semibold">synthetic</span>}</td>
                  <td className="text-ink-2">{x.city}</td><td className="tnum">{x.flats}</td><td className="tnum">{x.scans}</td>
                  <td className="pr-4 text-right"><Link href={`/s/${x.id}`} className="inline-flex items-center text-xs font-semibold">Open <ArrowUpRight className="size-3.5" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <CreateSociety />
          <Card className="p-5">
            <h2 className="font-semibold">Training data export</h2>
            <p className="mt-1 text-sm text-ink-2">Human corrections as NDJSON (one line per correction). Image links are included only where the society consented to sharing photos.</p>
            <a href="/api/export/corrections" className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-paper hover:bg-ink-2"><Download className="size-4" />Download corrections.ndjson</a>
          </Card>
        </div>
      </main>
    </div>
  );
}
