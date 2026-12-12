"use client";
// Client-side resize to ≤1280px JPEG q0.85 (FR3) — native canvas, no library.
export async function prepareImage(src: Blob, maxEdge = 1280): Promise<{ blob: Blob; url: string; canvas: HTMLCanvasElement }> {
  const bmp = await createImageBitmap(src, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxEdge / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), "image/jpeg", 0.85));
  if (blob.size > 4 * 1024 * 1024) throw new Error("Photo is too large even after resizing");
  return { blob, url: URL.createObjectURL(blob), canvas };
}
