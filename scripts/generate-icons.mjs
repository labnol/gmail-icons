import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const svgPath = path.join(__dirname, 'icon.svg');
const outDir = path.join(rootDir, 'public', 'icons');
const chromeBin = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SIZES = [16, 32, 48, 128];

const svgContent = await fs.readFile(svgPath, 'utf8');
await fs.mkdir(outDir, { recursive: true });

for (const size of SIZES) {
  // For 16px, boost row dot visibility slightly by rendering full-bleed
  const sizedSvg =
    size <= 16
      ? svgContent
          .replace('viewBox="0 0 128 128"', 'viewBox="2 2 124 124"')
          .replace('rx="28" fill="url(#bg)"', 'rx="24" fill="url(#bg)"')
      : svgContent;

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${size}px; height: ${size}px; overflow: hidden; background: transparent; }
  svg { width: ${size}px; height: ${size}px; display: block; }
</style>
</head>
<body>${sizedSvg}</body>
</html>`;

  const tmpHtml = path.join(os.tmpdir(), `gsi-icon-${size}.html`);
  const outPath = path.join(outDir, `icon-${size}.png`);
  await fs.writeFile(tmpHtml, html, 'utf8');

  execFileSync(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--default-background-color=00000000',
      '--force-device-scale-factor=1',
      `--window-size=${size},${size}`,
      `--screenshot=${outPath}`,
      `file://${tmpHtml}`,
    ],
    { stdio: 'pipe' }
  );

  await fs.rm(tmpHtml, { force: true });
  const stat = await fs.stat(outPath);
  console.log(`Generated public/icons/icon-${size}.png (${size}x${size}, ${stat.size} bytes)`);
}
