import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const isFirefox = process.argv.includes('--firefox');
const distDir = path.join(rootDir, isFirefox ? 'dist-firefox' : 'dist');
const pkg = JSON.parse(await fs.readFile(path.join(rootDir, 'package.json'), 'utf8'));
const outDir = path.join(rootDir, 'release');
const zipName = isFirefox
  ? `gmail-sender-icons-firefox-v${pkg.version}.zip`
  : `gmail-sender-icons-v${pkg.version}.zip`;
const zipPath = path.join(outDir, zipName);

await fs.mkdir(outDir, { recursive: true });
await fs.rm(zipPath, { force: true });

execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: distDir, stdio: 'inherit' });

const stat = await fs.stat(zipPath);
console.log(`Packaged ${path.relative(rootDir, zipPath)} (${(stat.size / 1024).toFixed(1)} KB)`);
