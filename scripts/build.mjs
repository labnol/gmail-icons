import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as viteBuild } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const isProd = process.env.NODE_ENV === 'production';
const isWatch = process.argv.includes('--watch');
const isFirefox = process.argv.includes('--firefox') || process.env.BROWSER === 'firefox';
const distDir = path.join(rootDir, isFirefox ? 'dist-firefox' : 'dist');

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

async function copyStatic() {
  await copyDir(publicDir, distDir);
  // Keep one browser-specific manifest at the root of each build output.
  const manifestSource = isFirefox ? 'manifest.firefox.json' : 'manifest.json';
  await fs.rm(path.join(distDir, 'manifest.json'), { force: true });
  await fs.rm(path.join(distDir, 'manifest.firefox.json'), { force: true });
  await fs.copyFile(path.join(publicDir, manifestSource), path.join(distDir, 'manifest.json'));
}

/**
 * MV3 content scripts do not natively support ES module `import` statements
 * when injected via manifest `content_scripts`. Building each entry point
 * separately (IIFE for content script, ESM for service worker, HTML/CSS/JS
 * bundle for popup) keeps the output tiny, fast, and 100% MV3-compliant
 * without any third-party Vite plugin or InboxSDK runtime.
 */
async function buildAll() {
  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(distDir, { recursive: true });
  await copyStatic();

  const commonBuild = {
    emptyOutDir: false,
    minify: isProd,
    sourcemap: isProd ? false : 'inline',
    target: isFirefox ? 'firefox115' : 'chrome120',
  };

  // 1. Content script (self-contained IIFE)
  await viteBuild({
    configFile: false,
    publicDir: false,
    logLevel: 'info',
    build: {
      ...commonBuild,
      outDir: distDir,
      lib: {
        entry: path.join(rootDir, 'src/content/index.ts'),
        name: 'GmailSenderIconsContent',
        formats: ['iife'],
        fileName: () => 'content.js',
      },
      rollupOptions: {
        output: {
          extend: false,
        },
      },
      watch: isWatch ? {} : null,
    },
  });

  // 2. Content stylesheet
  await fs.copyFile(
    path.join(rootDir, 'src/content/styles.css'),
    path.join(distDir, 'content.css')
  );

  // 3. Background script: ES module service worker on Chromium, classic
  // background script (event page) on Firefox.
  await viteBuild({
    configFile: false,
    publicDir: false,
    logLevel: 'info',
    build: {
      ...commonBuild,
      outDir: distDir,
      lib: {
        entry: path.join(rootDir, 'src/background/service-worker.ts'),
        name: isFirefox ? 'GmailSenderIconsBackground' : undefined,
        formats: [isFirefox ? 'iife' : 'es'],
        fileName: () => 'background.js',
      },
      watch: isWatch ? {} : null,
    },
  });

  // 4. Popup UI (standard multi-asset HTML entry)
  await viteBuild({
    configFile: false,
    publicDir: false,
    logLevel: 'info',
    base: './',
    root: path.join(rootDir, 'src/popup'),
    build: {
      ...commonBuild,
      outDir: path.join(distDir, 'popup'),
      rollupOptions: {
        input: path.join(rootDir, 'src/popup/popup.html'),
        output: {
          entryFileNames: 'popup.js',
          assetFileNames: '[name][extname]',
        },
      },
      watch: isWatch ? {} : null,
    },
  });

  if (isWatch) {
    console.log('\nWatching for changes... Press Ctrl+C to stop.');
  } else {
    const stats = await reportBundleSizes();
    console.log(`\nBuild complete (${isFirefox ? 'dist-firefox' : 'dist'}/):`);
    for (const [file, size] of stats) {
      console.log(`  ${file.padEnd(28)} ${(size / 1024).toFixed(1)} KB`);
    }
  }
}

async function reportBundleSizes(dir = distDir, prefix = '') {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const fullPath = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...(await reportBundleSizes(fullPath, rel)));
    } else {
      const stat = await fs.stat(fullPath);
      results.push([rel, stat.size]);
    }
  }
  return results;
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
