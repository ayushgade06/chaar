/**
 * Expand a flat pattern into labels.
 *  "A-101..A-410"  → floors 1–4 × units 01–10 (A-101 … A-110, A-201 … A-410)
 *  "B-1..B-12"     → B-1 … B-12
 *  "101, 102, Shop-3" → as listed
 * Comma-separated parts can be mixed. Max 500 flats per call.
 */
export function expandFlats(pattern: string): string[] {
  const out: string[] = [];
  for (const raw of pattern.split(/[,\n]/)) {
    const part = raw.trim();
    if (!part) continue;
    const m = part.match(/^(.*?)(\d+)\s*\.\.\s*(.*?)(\d+)$/);
    if (!m) {
      out.push(part);
      continue;
    }
    const [, p1, a, p2, b] = m;
    if (p1 !== p2) throw new Error(`"${part}": both ends need the same prefix`);
    const lo = Number(a), hi = Number(b);
    if (hi < lo) throw new Error(`"${part}": end is before start`);
    if (a.length >= 3 && b.length === a.length) {
      // floor/unit numbering: last two digits are the unit
      const [f1, u1, f2, u2] = [Math.floor(lo / 100), lo % 100, Math.floor(hi / 100), hi % 100];
      if (u2 < u1) throw new Error(`"${part}": unit range is reversed`);
      if ((f2 - f1 + 1) * (u2 - u1 + 1) + out.length > 500) throw new Error("At most 500 flats at a time");
      for (let f = f1; f <= f2; f++) for (let u = u1; u <= u2; u++) out.push(`${p1}${f}${String(u).padStart(2, "0")}`);
    } else {
      if (hi - lo + 1 + out.length > 500) throw new Error("At most 500 flats at a time");
      for (let n = lo; n <= hi; n++) out.push(`${p1}${n}`);
    }
    if (out.length > 500) throw new Error("At most 500 flats at a time");
  }
  const uniq = [...new Set(out)];
  if (uniq.length > 500) throw new Error("At most 500 flats at a time");
  for (const f of uniq) if (f.length > 32) throw new Error(`"${f}" is too long`);
  return uniq;
}
