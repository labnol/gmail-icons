import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const htmlPath = path.join(rootDir, 'scripts', 'store-screenshots.html');
const outDir = path.join(rootDir, 'store-assets');
const chromeBin = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const targets = [
  { slide: '1', file: 'screenshot-1-inbox.png', width: 1280, height: 800 },
  { slide: '2', file: 'screenshot-2-spoofing-alerts.png', width: 1280, height: 800 },
  { slide: '3', file: 'screenshot-3-click-to-filter.png', width: 1280, height: 800 },
  { slide: '4', file: 'screenshot-4-settings-popup.png', width: 1280, height: 800 },
  { slide: '5', file: 'screenshot-5-dark-mode.png', width: 1280, height: 800 },
  { slide: 'promo', file: 'promo-tile-small-440x280.png', width: 440, height: 280 },
  { slide: 'marquee', file: 'promo-tile-marquee-1400x560.png', width: 1400, height: 560 },
];

await fs.mkdir(outDir, { recursive: true });

for (const target of targets) {
  const outPath = path.join(outDir, target.file);
  const url = `file://${htmlPath}?slide=${target.slide}`;
  execFileSync(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${target.width},${target.height}`,
      `--screenshot=${outPath}`,
      url,
    ],
    { stdio: 'pipe' }
  );
  const stat = await fs.stat(outPath);
  console.log(`Generated store-assets/${target.file} (${target.width}x${target.height}, ${(stat.size / 1024).toFixed(1)} KB)`);
}
