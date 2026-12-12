import type { Metadata } from "next";
import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import QRCode from "qrcode";
import { STREAMS } from "@rules/catalog";
import { Mark } from "@/components/logo";
import { PrintButton } from "@/components/print-button";
import { STREAM_STYLE, StreamIcon } from "@/components/stream";
import { getDb, schema as s } from "@/lib/db";
import { managerSociety } from "@/lib/manager-page";
import { publicOrigin } from "@/lib/origin";

export const metadata: Metadata = { title: "Door cards" };

export default function Page(props: PageProps<"/s/[id]/qr">) {
  return <Suspense fallback={<p className="p-8 text-ink-3">Preparing cards…</p>}><Sheet {...props} /></Suspense>;
}

async function Sheet({ params }: PageProps<"/s/[id]/qr">) {
  const { id } = await params;
  const soc = await managerSociety(id, `/s/${id}/qr`);
  const origin = await publicOrigin();
  const flats = await getDb().select({ flatLabel: s.households.flatLabel, token: s.households.token })
    .from(s.households).where(eq(s.households.societyId, id)).orderBy(asc(s.households.flatLabel));
  const cards = await Promise.all(flats.map(async (f) => ({
    ...f, svg: await QRCode.toString(`${origin}/h/${f.token}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#14161a", light: "#ffffff" } }),
  })));

  return (
    <div className="mx-auto w-full max-w-[210mm] p-6 print:p-0">
      <div className="no-print mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Door cards — {soc.name}</h1>
          <p className="text-sm text-ink-2">A4, 8 cards per page. Print, cut, and stick at eye level next to each door.</p>
        </div>
        <PrintButton />
      </div>
      <div className="grid grid-cols-2 gap-[6mm] print:gap-[4mm]">
        {cards.map((c) => (
          <div key={c.token} className="flex h-[64mm] break-inside-avoid overflow-hidden rounded-[3mm] border border-ink/80 bg-white">
            <div className="flex w-[7mm] flex-col">
              {STREAMS.map((st) => <div key={st} className={`flex-1 ${st === "special_care" ? "hazard" : STREAM_STYLE[st].bg}`} />)}
            </div>
            <div className="flex flex-1 flex-col justify-between p-[4mm]">
              <div className="flex items-center gap-[2mm]">
                <Mark size={22} />
                <span className="font-display text-[15px] font-bold">Chaar</span>
                <span className="ml-auto truncate text-[9px] text-ink-3">{soc.name}</span>
              </div>
              <div className="flex items-end gap-[4mm]">
                <div className="size-[34mm] shrink-0" dangerouslySetInnerHTML={{ __html: c.svg }} />
                <div className="min-w-0">
                  <div className="text-[9px] uppercase tracking-wider text-ink-3">Flat</div>
                  <div className="font-display text-[26px] leading-none font-extrabold">{c.flatLabel}</div>
                  <div className="mt-[2mm] space-y-[0.5mm] text-[9px] leading-tight text-ink-2">
                    <div lang="mr">स्कॅन करा · ओला · सुका · सॅनिटरी · विशेष</div>
                    <div lang="hi">स्कैन करें · गीला · सूखा · सैनिटरी · विशेष</div>
                    <div>Scan me · Wet · Dry · Sanitary · Special</div>
                  </div>
                  <div className="mt-[2mm] flex gap-[1mm]">
                    {STREAMS.map((st) => <span key={st} className={`grid size-[5mm] place-items-center rounded-[1mm] ${STREAM_STYLE[st].bg} ${STREAM_STYLE[st].text}`}><StreamIcon stream={st} className="size-[3.2mm]" /></span>)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!cards.length && <p className="text-ink-3">No flats yet.</p>}
    </div>
  );
}
