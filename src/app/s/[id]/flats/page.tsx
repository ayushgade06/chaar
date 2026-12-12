import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { sql } from "drizzle-orm";
import { ArrowUpRight, Printer } from "lucide-react";
import { ManagerShell } from "@/components/manage/shell";
import { ButtonLink, Card, Skeleton, pct } from "@/components/ui";
import { getDb } from "@/lib/db";
import { LANG_NAMES } from "@/lib/i18n";
import { managerSociety } from "@/lib/manager-page";
import type { Lang } from "@rules/catalog";

export const metadata: Metadata = { title: "Flats & door cards" };

export default function Page(props: PageProps<"/s/[id]/flats">) {
  return <Suspense fallback={<div className="mx-auto w-full max-w-6xl p-5"><Skeleton className="h-96" /></div>}><Flats {...props} /></Suspense>;
}

async function Flats({ params }: PageProps<"/s/[id]/flats">) {
  const { id } = await params;
  const soc = await managerSociety(id, `/s/${id}/flats`);
  const r = (await getDb().execute(sql`
    select h.flat_label, h.token, h.language, count(sc.id)::int as scans, max(sc.captured_at) as last,
           (100.0 * count(sc.id) filter (where sc.segregated) / nullif(count(sc.id), 0))::float8 as pct
    from households h left join scans sc on sc.household_id = h.id and sc.captured_at >= now() - interval '30 days'
    where h.society_id = ${id} group by h.id order by h.flat_label`)) as unknown;
  const rows = (Array.isArray(r) ? r : (r as { rows: unknown[] }).rows) as { flat_label: string; token: string; language: Lang; scans: number; last: string | null; pct: number | null }[];

  return (
    <ManagerShell societyId={id} name={soc.name} isDemo={soc.isDemo} active="flats">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight" style={{ fontStretch: "104%" }}>Flats &amp; door cards</h1>
          <p className="mt-1 text-ink-2">{rows.length} flats. Each has a private QR link; stick the card on the door.</p>
        </div>
        <div className="flex gap-2">
          <ButtonLink href={`/s/${id}/settings`} variant="secondary">Add flats</ButtonLink>
          <ButtonLink href={`/s/${id}/qr`}><Printer className="size-4" />Print door cards</ButtonLink>
        </div>
      </div>
      <Card className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="border-b border-line text-left text-xs text-ink-3">
            <tr><th className="px-4 py-2.5 font-medium">Flat</th><th className="font-medium">Language</th><th className="font-medium">Bags (30d)</th><th className="font-medium">Segregated</th><th className="font-medium">Last check</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {rows.map((f) => (
              <tr key={f.token} className="hover:bg-paper-2/50">
                <td className="px-4 py-2.5 font-semibold tnum">{f.flat_label}</td>
                <td className="text-ink-2">{LANG_NAMES[f.language]}</td>
                <td className="tnum text-ink-2">{f.scans}</td>
                <td className={`tnum ${f.pct != null && f.pct < 60 ? "text-sanitary font-semibold" : "text-ink-2"}`}>{pct(f.pct)}</td>
                <td className="text-ink-3">{f.last ? new Date(f.last).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}</td>
                <td className="pr-4 text-right"><Link href={`/h/${f.token}`} className="inline-flex items-center text-xs font-semibold text-ink-2 hover:text-ink">Card <ArrowUpRight className="size-3.5" /></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-8 text-center text-ink-3">No flats yet. <Link className="underline" href={`/s/${id}/settings`}>Add flats</Link> to print door cards.</p>}
      </Card>
    </ManagerShell>
  );
}
