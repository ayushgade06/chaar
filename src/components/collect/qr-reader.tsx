"use client";
import { useEffect, useRef, useState } from "react";

export const tokenFromQr = (text: string): string | null => {
  const m = text.match(/\/h\/([A-Za-z0-9_-]{22})(?:[/?#]|$)/) ?? text.trim().match(/^([A-Za-z0-9_-]{22})$/);
  return m ? m[1] : null;
};

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/** Camera QR reader: native BarcodeDetector where available, jsQR fallback. */
export function QrReader({ onToken, onError }: { onToken: (token: string) => void; onError: (msg: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let cancelled = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
        if (cancelled) return;
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        setLive(true);
        const BD = (globalThis as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
        let native: Detector | null = null;
        if (BD) try { native = new BD({ formats: ["qr_code"] }); } catch { native = null; }
        const jsQR = native ? null : (await import("jsqr")).default;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        let last = 0;
        const tick = async (ts: number) => {
          if (cancelled || done.current) return;
          if (ts - last > 180 && v.readyState >= 2) {
            last = ts;
            let text: string | null = null;
            if (native) {
              const r = await native.detect(v).catch(() => []);
              text = r[0]?.rawValue ?? null;
            } else if (jsQR) {
              const w = Math.min(640, v.videoWidth), h = Math.round((v.videoHeight / v.videoWidth) * w);
              canvas.width = w; canvas.height = h;
              ctx.drawImage(v, 0, 0, w, h);
              text = jsQR(ctx.getImageData(0, 0, w, h).data, w, h)?.data ?? null;
            }
            const tok = text && tokenFromQr(text);
            if (tok) {
              done.current = true;
              navigator.vibrate?.(40);
              onToken(tok);
              return;
            }
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      } catch (e) {
        onError((e as Error).name === "NotAllowedError" ? "denied" : "unavailable");
      }
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onToken, onError]);

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-ink">
      <video ref={video} playsInline muted className="size-full object-cover" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="relative size-[62%]">
          {["left-0 top-0 border-l-4 border-t-4 rounded-tl-xl", "right-0 top-0 border-r-4 border-t-4 rounded-tr-xl", "left-0 bottom-0 border-l-4 border-b-4 rounded-bl-xl", "right-0 bottom-0 border-r-4 border-b-4 rounded-br-xl"].map((c) => (
            <span key={c} className={`absolute size-10 border-paper ${c}`} />
          ))}
        </div>
      </div>
      {!live && <div className="absolute inset-0 grid place-items-center text-sm text-paper/70">Starting camera…</div>}
    </div>
  );
}
