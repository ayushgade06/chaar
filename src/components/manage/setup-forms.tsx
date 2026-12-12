"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card } from "../ui";

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const j = r ? await r.json().catch(() => ({})) : {};
  if (!r?.ok) throw new Error(j.error?.message ?? "Request failed");
  return j;
}

export function SetupForms({ societyId }: { societyId: string }) {
  const router = useRouter();
  const [pattern, setPattern] = useState("");
  const [lang, setLang] = useState("mr");
  const [flatMsg, setFlatMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [cname, setCname] = useState("");
  const [pin, setPin] = useState("");
  const [colMsg, setColMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <Card className="p-5">
        <h2 className="font-semibold">Add flats</h2>
        <form className="mt-3 space-y-3" onSubmit={async (e) => {
          e.preventDefault(); setBusy("flats"); setFlatMsg(null);
          try {
            const j = await post(`/api/admin/societies/${societyId}/households`, { pattern, language: lang });
            setFlatMsg({ ok: true, text: `Added ${j.created} flat${j.created === 1 ? "" : "s"}${j.skippedExisting ? `, ${j.skippedExisting} already existed` : ""}.` });
            setPattern(""); router.refresh();
          } catch (err) { setFlatMsg({ ok: false, text: (err as Error).message }); }
          setBusy(null);
        }}>
          <label className="block text-sm">
            <span className="font-semibold">Flat numbers</span>
            <input value={pattern} onChange={(e) => setPattern(e.target.value)} required placeholder="B-101..B-410, Shop-1"
              className="mt-1 h-11 w-full rounded-lg bg-white px-3 font-mono ring-1 ring-line outline-none focus:ring-2 focus:ring-dry" />
            <span className="mt-1 block text-xs text-ink-3">“B-101..B-410” makes floors 1–4 × flats 01–10. Separate several with commas.</span>
          </label>
          <label className="block text-sm">
            <span className="font-semibold">Default card language</span>
            <select value={lang} onChange={(e) => setLang(e.target.value)} className="mt-1 h-11 w-full rounded-lg bg-white px-3 ring-1 ring-line">
              <option value="mr">मराठी (Marathi)</option><option value="hi">हिन्दी (Hindi)</option><option value="en">English</option>
            </select>
          </label>
          {flatMsg && <p role="status" className={`text-sm ${flatMsg.ok ? "text-wet" : "text-sanitary"}`}>{flatMsg.text}</p>}
          <Button type="submit" loading={busy === "flats"}>Add flats</Button>
        </form>
      </Card>
      <Card className="p-5">
        <h2 className="font-semibold">Add a collector</h2>
        <form className="mt-3 space-y-3" onSubmit={async (e) => {
          e.preventDefault(); setBusy("col"); setColMsg(null);
          try {
            await post(`/api/admin/societies/${societyId}/collectors`, { displayName: cname, pin, language: "mr" });
            setColMsg({ ok: true, text: `${cname} can now sign in with their PIN.` });
            setCname(""); setPin(""); router.refresh();
          } catch (err) { setColMsg({ ok: false, text: (err as Error).message }); }
          setBusy(null);
        }}>
          <label className="block text-sm"><span className="font-semibold">Name</span>
            <input value={cname} onChange={(e) => setCname(e.target.value)} required minLength={2} className="mt-1 h-11 w-full rounded-lg bg-white px-3 ring-1 ring-line outline-none focus:ring-2 focus:ring-dry" />
          </label>
          <label className="block text-sm"><span className="font-semibold">PIN (4–8 digits)</span>
            <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} required inputMode="numeric" pattern="\d{4,8}" className="mt-1 h-11 w-full rounded-lg bg-white px-3 font-mono ring-1 ring-line outline-none focus:ring-2 focus:ring-dry" />
          </label>
          {colMsg && <p role="status" className={`text-sm ${colMsg.ok ? "text-wet" : "text-sanitary"}`}>{colMsg.text}</p>}
          <Button type="submit" loading={busy === "col"}>Add collector</Button>
        </form>
      </Card>
    </div>
  );
}
