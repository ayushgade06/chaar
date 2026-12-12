// Renders the Chaar mark to public/icon.svg + PNG icons (run once; outputs are committed).
import sharp from "sharp";
import { writeFileSync } from "node:fs";
const mark = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><pattern id="hz" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="4" height="4" fill="#f2c230"/><rect width="2" height="4" fill="#14161a"/></pattern></defs>
<rect width="32" height="32" rx="${pad ? 0 : 7}" fill="#14161a"/><g transform="translate(16 16) scale(${pad ? 0.62 : 0.8}) translate(-16 -16)">
<path d="M16 16V2a14 14 0 0 0-14 14z" fill="#2e9e5b"/><path d="M16 16V2a14 14 0 0 1 14 14z" fill="#2f6fdb"/><path d="M16 16h14a14 14 0 0 1-14 14z" fill="#d64545"/><path d="M16 16h-14a14 14 0 0 0 14 14z" fill="url(#hz)"/><circle cx="16" cy="16" r="4.2" fill="#f7f5ef"/></g></svg>`;
writeFileSync("public/icon.svg", mark(false));
for (const [n, s, pad] of [["icon-192.png", 192, false], ["icon-512.png", 512, false], ["icon-maskable-512.png", 512, true]])
  await sharp(Buffer.from(mark(pad)), { density: 1200 }).resize(s, s).png().toFile(`public/${n}`);
console.log("icons ok");
