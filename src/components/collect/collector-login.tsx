"use client";
import { Delete } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "../logo";
import { Button, Skeleton } from "../ui";

type Soc = { id: string; name: string; city: string; isDemo: boolean };
type Col = { id: string; displayName: string };

export function CollectorLogin() {
  const [socs, setSocs] = useState<Soc[] | null>(null);
  const [soc, setSoc] = useState<string>("");
  const [cols, setCols] = useState<Col[] | null>(null);
  const [col, setCol] = useState<string>("");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/societies").then((r) => r.json()).then((j) => {
      setSocs(j.societies);
      if (j.societies.length) setSoc(j.societies[0].id);
    }).catch(() => setErr("Can't reach the server. Check your connection."));
  }, []);
  useEffect(() => {
    if (!soc) return;
    fetch(`/api/societies/${soc}/collectors`).then((r) => r.json()).then((j) => { setCols(j.collectors); if (j.collectors.length) setCol(j.collectors[0].id); });
  }, [soc]);

  async function submit(p = pin) {
    if (!col || p.length < 4) return;
    setBusy(true); setErr(null);
    const r = await fetch("/api/auth/collector", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ societyId: soc, collectorId: col, pin: p }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) location.reload();
    else { setPin(""); setErr(r ? (await r.json()).error?.message ?? "Sign-in failed" : "Offline"); }
  }
  const press = (d: string) => {
    if (busy) return;
    const p = (pin + d).slice(0, 8);
    setPin(p);
    if (p.length === 4) submit(p);
  };
  const isDemo = socs?.find((x) => x.id === soc)?.isDemo;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 py-8">
      <Logo />
      <h1 className="mt-10 font-display text-3xl font-extrabold tracking-tight" style={{ fontStretch: "106%" }}>Collector sign-in</h1>
      <p className="mt-1 text-ink-2">Pick your society and your name, then your 4-digit PIN.</p>

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-semibold">Society</span>
          {socs ? (
            <select value={soc} onChange={(e) => { setSoc(e.target.value); setCols(null); setCol(""); }} className="mt-1 h-12 w-full rounded-lg bg-white px-3 ring-1 ring-line">
              {socs.map((x) => <option key={x.id} value={x.id}>{x.name} — {x.city}</option>)}
            </select>
          ) : <Skeleton className="mt-1 h-12" />}
        </label>
        <div>
          <span className="text-sm font-semibold">Collector</span>
          <div className="mt-1 flex flex-wrap gap-2">
            {cols ? cols.map((c) => (
              <button key={c.id} type="button" onClick={() => setCol(c.id)} aria-pressed={col === c.id}
                className={`h-11 rounded-full px-4 text-sm font-semibold ring-1 transition ${col === c.id ? "bg-ink text-paper ring-ink" : "bg-white ring-line hover:bg-paper-2"}`}>{c.displayName}</button>
            )) : <Skeleton className="h-11 w-48 rounded-full" />}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-3" aria-label="PIN">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`size-4 rounded-full ring-2 ring-ink/40 transition ${pin.length > i ? "bg-ink ring-ink" : ""}`} />)}
      </div>
      {err && <p role="alert" className="mt-3 text-center text-sm font-medium text-sanitary">{err}</p>}
      {isDemo && <p className="mt-3 text-center text-xs text-ink-3">Demo PINs: Sunita 1234 · Rekha 5678</p>}

      <div className="mt-5 grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} className="h-16 rounded-xl bg-white font-display text-2xl font-bold ring-1 ring-line active:bg-paper-3">{d}</button>
        ))}
        <span />
        <button type="button" onClick={() => press("0")} className="h-16 rounded-xl bg-white font-display text-2xl font-bold ring-1 ring-line active:bg-paper-3">0</button>
        <button type="button" onClick={() => setPin(pin.slice(0, -1))} className="grid h-16 place-items-center rounded-xl text-ink-2 active:bg-paper-3" aria-label="Delete"><Delete className="size-6" /></button>
      </div>
      <Button size="lg" className="mt-4" loading={busy} disabled={pin.length < 4} onClick={() => submit()}>Sign in</Button>
    </div>
  );
}
