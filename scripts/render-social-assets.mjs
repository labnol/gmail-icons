import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const htmlPath = path.join(rootDir, 'scripts', 'social-slides.html');
const chromeBin = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const formats = [
  { ratio: 'wide', dir: 'x-16x9', width: 1600, height: 900 },
  { ratio: 'square', dir: 'x-1x1', width: 1080, height: 1080 },
];

const slides = [
  { id: '1', slug: '01-inbox-overview' },
  { id: '2', slug: '02-spoofing-alerts' },
  { id: '3', slug: '03-click-to-filter' },
  { id: '4', slug: '04-dark-mode-and-popup' },
];

for (const fmt of formats) {
  const outDir = path.join(rootDir, 'social-assets', fmt.dir);
  await fs.mkdir(outDir, { recursive: true });
  for (const s of slides) {
    const outPath = path.join(outDir, `${s.slug}.png`);
    const url = `file://${htmlPath}?slide=${s.id}&ratio=${fmt.ratio}`;
    execFileSync(
      chromeBin,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        `--window-size=${fmt.width},${fmt.height}`,
        `--screenshot=${outPath}`,
        url,
      ],
      { stdio: 'pipe' }
    );
    const stat = await fs.stat(outPath);
    console.log(
      `Generated social-assets/${fmt.dir}/${s.slug}.png (${fmt.width}x${fmt.height}, ${(stat.size / 1024).toFixed(1)} KB)`
    );
  }
}
