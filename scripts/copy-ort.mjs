// Copies the onnxruntime-web runtime files into public/ort so the detector
// works offline (served same-origin and cached by the service worker).
import { copyFileSync, mkdirSync } from "node:fs";

const src = "node_modules/onnxruntime-web/dist/";
mkdirSync("public/ort", { recursive: true });
for (const f of ["ort-wasm-simd-threaded.jsep.mjs", "ort-wasm-simd-threaded.jsep.wasm"]) copyFileSync(src + f, "public/ort/" + f);
console.log("onnxruntime-web files copied to public/ort");
