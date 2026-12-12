"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card } from "../ui";

export function CreateSociety() {
  const router = useRouter();
  const [f, setF] = useState({ name: "", city: "", passcode: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const input = "mt-1 h-11 w-full rounded-lg bg-white px-3 ring-1 ring-line outline-none focus:ring-2 focus:ring-dry";
  return (
    <Card className="p-5">
      <h2 className="font-semibold">New society</h2>
      <form className="mt-3 space-y-3" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setMsg(null);
        const r = await fetch("/api/admin/societies", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
        const j = r ? await r.json().catch(() => ({})) : {};
        setBusy(false);
        if (r?.ok) { setMsg({ ok: true, text: `Created ${j.society.name}. Open it to add flats and collectors.` }); setF({ name: "", city: "", passcode: "" }); router.refresh(); }
        else setMsg({ ok: false, text: j.error?.message ?? "Could not create society" });
      }}>
        <label className="block text-sm"><span className="font-semibold">Name</span><input required minLength={2} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} /></label>
        <label className="block text-sm"><span className="font-semibold">City</span><input required minLength={2} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className={input} /></label>
        <label className="block text-sm"><span className="font-semibold">Manager passcode (min 8)</span><input required minLength={8} type="password" autoComplete="new-password" value={f.passcode} onChange={(e) => setF({ ...f, passcode: e.target.value })} className={input} /></label>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-wet" : "text-sanitary"}`}>{msg.text}</p>}
        <Button type="submit" loading={busy}>Create society</Button>
      </form>
    </Card>
  );
}
