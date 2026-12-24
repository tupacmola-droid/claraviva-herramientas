import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const dropSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5eead4"/>
      <stop offset="55%" stop-color="#0f766e"/>
      <stop offset="100%" stop-color="#0c4a6e"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="#f0fdfa"/>
  <path d="M256 72c18 46 112 128 112 214a112 112 0 1 1-224 0C144 200 238 118 256 72z" fill="url(#g)"/>
  <path d="M214 214c18-28 36-52 42-70 8 22 28 48 46 74-28-8-58-8-88-4z" fill="#ecfeff" opacity="0.55"/>
</svg>
`;

async function writePng(file, size) {
  const buffer = await sharp(Buffer.from(dropSvg)).resize(size, size).png().toBuffer();
  await writeFile(file, buffer);
}

const publicDir = path.join(process.cwd(), "public");
const appDir = path.join(process.cwd(), "src", "app");
await mkdir(publicDir, { recursive: true });
await writeFile(path.join(publicDir, "logo.svg"), dropSvg.trim());
await writePng(path.join(publicDir, "icon-192.png"), 192);
await writePng(path.join(publicDir, "icon-512.png"), 512);
await writePng(path.join(appDir, "icon.png"), 64);
await writePng(path.join(appDir, "apple-icon.png"), 180);
console.log("Iconos generados");
