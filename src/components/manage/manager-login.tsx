"use client";
import { useEffect, useState } from "react";
import { Button, Skeleton } from "../ui";

type Soc = { id: string; name: string; city: string; isDemo: boolean };

export function ManagerLogin({ initialSociety, next, demoPasscode }: { initialSociety?: string; next?: string; demoPasscode: string }) {
  const [socs, setSocs] = useState<Soc[] | null>(null);
  const [soc, setSoc] = useState(initialSociety ?? "");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/societies").then((r) => r.json()).then((j) => {
      setSocs(j.societies);
      if (!initialSociety && j.societies.length) setSoc(j.societies[0].id);
    }).catch(() => setErr("Can't reach the server."));
  }, [initialSociety]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const body = admin ? { superadmin: true, passcode: pass } : { societyId: soc, passcode: pass };
    const r = await fetch("/api/auth/manager", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    if (r?.ok) {
      const j = await r.json();
      location.href = next ?? (j.role === "superadmin" ? "/admin" : `/s/${j.societyId}`);
    } else setErr(r ? (await r.json()).error?.message ?? "Sign-in failed" : "Offline");
  }
  const selected = socs?.find((x) => x.id === soc);

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-14">
      <h1 className="font-display text-3xl font-extrabold tracking-tight" style={{ fontStretch: "106%" }}>{admin ? "Admin sign-in" : "Society sign-in"}</h1>
      <p className="mt-1 text-ink-2">{admin ? "Create societies and export corrections." : "For society managers: compliance dashboard, door cards and monthly reports."}</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {!admin && (
          <label className="block">
            <span className="text-sm font-semibold">Society</span>
            {socs ? (
              <select value={soc} onChange={(e) => setSoc(e.target.value)} className="mt-1 h-12 w-full rounded-lg bg-white px-3 ring-1 ring-line">
                {socs.map((x) => <option key={x.id} value={x.id}>{x.name} — {x.city}</option>)}
              </select>
            ) : <Skeleton className="mt-1 h-12" />}
          </label>
        )}
        <label className="block">
          <span className="text-sm font-semibold">Passcode</span>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" required minLength={4}
            className="mt-1 h-12 w-full rounded-lg bg-white px-3 ring-1 ring-line outline-none focus:ring-2 focus:ring-dry" />
        </label>
        {err && <p role="alert" className="text-sm font-medium text-sanitary">{err}</p>}
        <Button size="lg" className="w-full" loading={busy} disabled={!admin && !soc} type="submit">Sign in</Button>
        {!admin && selected?.isDemo && (
          <button type="button" onClick={() => setPass(demoPasscode)} className="w-full rounded-lg bg-special-soft px-3 py-2.5 text-left text-sm ring-1 ring-special/50">
            <b>Judges:</b> the demo society passcode is <code className="font-mono font-bold">{demoPasscode}</code> — tap to fill.
          </button>
        )}
      </form>
      <button type="button" onClick={() => { setAdmin(!admin); setErr(null); }} className="mt-8 text-sm text-ink-3 underline">
        {admin ? "Back to society sign-in" : "Platform admin"}
      </button>
    </main>
  );
}
