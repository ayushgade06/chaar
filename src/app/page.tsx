import { ArrowRight, ArrowUpRight, Camera, LayoutDashboard, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import { IN_SWM_2026, STREAMS } from "@rules/catalog";
import { SiteFooter, SiteHeader } from "@/components/site";
import { STREAM_STYLE, StreamIcon } from "@/components/stream";
import { TryBag } from "@/components/try-bag";
import { ButtonLink, Eyebrow } from "@/components/ui";
import { getDb, schema as s } from "@/lib/db";
import { DEMO_SOCIETY_ID } from "../../db/demo";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* HERO */}
        <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 pb-16 md:grid-cols-[1.3fr_1fr] md:pt-20">
          <div>
            <Eyebrow>Solid Waste Management Rules 2026 · in force since 1 April 2026</Eyebrow>
            <h1 className="mt-5 font-display text-[40px] leading-[1.02] font-extrabold tracking-[-0.02em] text-balance sm:text-[56px]" style={{ fontStretch: "104%" }}>
              Indian law now says every home must split its waste four ways. <span className="text-ink-3">Nobody checks.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-2 text-pretty">
              Chaar gives the waste collector at the door a two-second check: scan the door QR, photograph the bag, and see what is misplaced, how
              many rupees of recyclables are at risk, and a report card the household can read in Marathi, Hindi or English.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#try" size="lg">Check a real bag photo <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href="/collect" size="lg" variant="outline">Open the collector app</ButtonLink>
            </div>
            <p className="mt-6 text-sm text-ink-3">Mandatory since April 2026. Measured by ward, not by bag, until now.</p>
          </div>

          {/* The four streams as public signage */}
          <div className="grid grid-cols-2 gap-2 self-center" aria-label="The four streams">
            {STREAMS.map((st) => {
              const S = STREAM_STYLE[st];
              const info = IN_SWM_2026.streams[st];
              return (
                <div key={st} className={`relative flex min-h-36 flex-col justify-between overflow-hidden rounded-xl p-4 ${S.bg} ${S.text} ${st === "special_care" ? "ring-2 ring-ink ring-inset" : ""}`}>
                  {st === "special_care" && <div className="hazard absolute inset-x-0 top-0 h-2" aria-hidden />}
                  <StreamIcon stream={st} className="size-7" />
                  <div>
                    <div className="font-display text-xl font-bold" style={{ fontStretch: "110%" }}>{info.name.en}</div>
                    <div lang="mr" className="text-sm opacity-85">{info.name.mr} · <span lang="hi">{info.name.hi}</span></div>
                    <div className="mt-1 text-[12px] leading-snug opacity-80">{info.examples.en}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* THE GAP */}
        <section className="border-y border-line bg-paper-2/60">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
            {[
              ["01", "Counted by ward, not by bag", "Door-to-door collection is reported for about 97% of urban wards, but no official source measures whether households actually segregate.", "ThePrint, MoHUA"],
              ["02", "The people who see every bag", "Pune's SWaCH cooperative — about 3,900 waste pickers — collects from more than 40 lakh residents. Their income depends on clean dry waste.", "YourStory, PMC contract"],
              ["03", "Mixing destroys value", "A sanitary pad or food scraps in a dry bag can make the paper, PET and cardboard in it unsellable. Batteries mixed in can leak or start fires.", "scraprates.in (Maharashtra)"],
            ].map(([n, h, p, src]) => (
              <div key={n}>
                <div className="font-display text-sm font-bold text-ink-3 tnum">{n}</div>
                <h2 className="mt-2 font-display text-xl font-bold">{h}</h2>
                <p className="mt-2 text-ink-2">{p}</p>
                <p className="mt-2 text-xs text-ink-3">Source: {src} · see <Link className="underline" href="/rules#sources">sources</Link></p>
              </div>
            ))}
          </div>
        </section>

        {/* TRY IT */}
        <section id="try" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 pt-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Live — the real pipeline</Eyebrow>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontStretch: "104%" }}>Check a bag yourself</h2>
              <p className="mt-2 max-w-2xl text-ink-2">
                The detector runs in your browser. Then a vision-language model double-checks the items it was unsure about and sweeps the photo for
                anything it missed — and says “not sure” instead of guessing.
              </p>
            </div>
          </div>
          <TryBag />
        </section>

        {/* THREE SURFACES */}
        <section className="mx-auto w-full max-w-6xl px-5 pt-24">
          <Eyebrow>Three surfaces, one record</Eyebrow>
          <h2 className="mt-2 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontStretch: "104%" }}>
            Operator, not citizen. Law, not vibes. Data, not demo.
          </h2>
          <ol className="mt-10 grid gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line md:grid-cols-3">
            <Surface n="1" icon={<Camera className="size-5" />} title="Collector scan" who="For the waste picker at the door"
              body="Big buttons, works offline, under five seconds a door. The verdict appears on the phone before the next bag is handed over." href="/collect" cta="Open collector app" />
            <Surface n="2" icon={<MessageSquareText className="size-5" />} title="Household card" who="For the family, in their language"
              body="A WhatsApp link, no app to install: exactly which item went in the wrong bag and how to fix it, in Marathi, Hindi or English." href={<Suspense fallback="/rules"><DemoCardHref /></Suspense>} cta="See a sample card" />
            <Surface n="3" icon={<LayoutDashboard className="size-5" />} title="Society dashboard" who="For the bulk-generator society"
              body="Segregation rate, contamination by stream, special-care items intercepted, rupees at risk, and a printable monthly record." href="/manage" cta="Open demo dashboard" />
          </ol>
        </section>

        {/* PIPELINE */}
        <section className="mx-auto w-full max-w-6xl px-5 pt-24">
          <Eyebrow>How a verdict is made</Eyebrow>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight" style={{ fontStretch: "104%" }}>Hybrid edge + cloud, with abstention</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-5">
            {[
              ["On-device detector", "YOLO nano in ONNX Runtime Web (WebGPU → WASM). Instant boxes, works in airplane mode."],
              ["Confidence router", "Calibrated thresholds τ_lo / τ_hi: confident boxes are accepted, uncertain ones are cropped."],
              ["VLM verify + sweep", "Claude Haiku checks the crops and sweeps the whole photo for missed hazards. Low confidence → “needs human check”."],
              ["Rules as data", "The SWM 2026 four-stream law is a versioned rules pack — penalties, rupee rates, tips in three languages."],
              ["Verdict + record", "Score, grade, misplaced items, ₹ at risk. Stored per household; corrections feed retraining."],
            ].map(([h, p], i) => (
              <div key={h} className="relative rounded-xl bg-white/70 p-4 ring-1 ring-line">
                <div className="font-display text-xs font-bold text-ink-3 tnum">STEP {i + 1}</div>
                <div className="mt-1 font-semibold">{h}</div>
                <p className="mt-1.5 text-sm text-ink-2">{p}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink-3">
            Evaluation numbers, the model card and known limitations are on the <Link href="/impact" className="underline">impact page</Link>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Surface({ n, icon, title, who, body, href, cta }: { n: string; icon: React.ReactNode; title: string; who: string; body: string; href: React.ReactNode; cta: string }) {
  return (
    <li className="flex flex-col bg-paper p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg bg-ink text-paper">{icon}</span>
        <span className="font-display text-sm font-bold text-ink-3 tnum">0{n}</span>
      </div>
      <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
      <div className="text-sm text-ink-3">{who}</div>
      <p className="mt-3 flex-1 text-ink-2">{body}</p>
      {typeof href === "string" ? (
        <Link href={href} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold hover:underline">{cta} <ArrowUpRight className="size-4" /></Link>
      ) : (
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold">{href}</span>
      )}
    </li>
  );
}

async function DemoCardHref() {
  let token: string | undefined;
  try {
    [{ token } = { token: undefined }] = await getDb().select({ token: s.households.token }).from(s.households)
      .where(eq(s.households.societyId, DEMO_SOCIETY_ID)).orderBy(asc(s.households.flatLabel)).limit(1);
  } catch { /* DB unavailable */ }
  return (
    <Link href={token ? `/h/${token}` : "/rules"} className="inline-flex items-center gap-1 hover:underline">
      See a sample card (synthetic) <ArrowUpRight className="size-4" />
    </Link>
  );
}
