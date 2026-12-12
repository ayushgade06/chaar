"use client";
// Offline scan queue (FR11): IndexedDB via idb-keyval. A scan is queued
// BEFORE upload, removed only after the server confirms it, so nothing is lost.
import { createStore, del, entries, set } from "idb-keyval";
import { nextDelayMs, shouldDrop } from "./queue-policy";

export type QueuedScan = {
  clientScanId: string;
  image: Blob;
  meta: Record<string, unknown>;
  flatLabel: string;
  tries: number;
  nextAt: number;
  lastError?: string;
  failed?: boolean; // permanent failure (e.g. 4xx) — kept for the collector to see
};

const store = () => createStore("chaar", "scan-queue");

export async function enqueue(q: Omit<QueuedScan, "tries" | "nextAt">) {
  await set(q.clientScanId, { ...q, tries: 0, nextAt: 0 } satisfies QueuedScan, store());
  notify();
}
export async function listQueue(): Promise<QueuedScan[]> {
  return (await entries<string, QueuedScan>(store())).map(([, v]) => v).sort((a, b) => a.clientScanId.localeCompare(b.clientScanId));
}
export async function removeQueued(id: string) {
  await del(id, store());
  notify();
}

export type UploadOutcome = { ok: true; status: number; body: unknown } | { ok: false; status: number; error: string };

export async function upload(q: Pick<QueuedScan, "image" | "meta">): Promise<UploadOutcome> {
  const fd = new FormData();
  fd.append("image", q.image, "bag.jpg");
  fd.append("meta", JSON.stringify(q.meta));
  try {
    const res = await fetch("/api/scans", { method: "POST", body: fd });
    const body = await res.json().catch(() => null);
    if (res.ok) return { ok: true, status: res.status, body };
    return { ok: false, status: res.status, error: body?.error?.message ?? `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, status: 0, error: (e as Error).message };
  }
}

let syncing: Promise<number> | null = null;
/** Upload everything due. Returns how many were synced. Safe to call often. */
export function syncQueue(force = false): Promise<number> {
  return (syncing ??= (async () => {
    let done = 0;
    try {
      for (const q of await listQueue()) {
        if (q.failed || (!force && q.nextAt > Date.now())) continue;
        if (typeof navigator !== "undefined" && !navigator.onLine) break;
        const r = await upload(q);
        if (r.ok) {
          await removeQueued(q.clientScanId);
          done++;
        } else if (shouldDrop(r.status)) {
          await set(q.clientScanId, { ...q, failed: true, lastError: r.error }, store());
        } else {
          const tries = q.tries + 1;
          await set(q.clientScanId, { ...q, tries, nextAt: Date.now() + nextDelayMs(tries), lastError: r.error }, store());
          if (r.status === 0) break; // network down: stop for now
        }
      }
    } finally {
      syncing = null;
      notify();
    }
    return done;
  })());
}

// Tiny pub-sub so the badge updates.
const listeners = new Set<() => void>();
export const onQueueChange = (fn: () => void) => (listeners.add(fn), () => listeners.delete(fn));
function notify() {
  for (const l of listeners) l();
}
