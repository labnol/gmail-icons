import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { extensionApi } from '../src/shared/browser';

interface Manifest {
  manifest_version: number;
  name: string;
  version: string;
  description: string;
  permissions: string[];
  host_permissions: string[];
  background: { service_worker?: string; type?: string; scripts?: string[] };
  content_scripts: { matches: string[]; js: string[]; css: string[]; run_at: string }[];
  action: { default_popup: string };
  icons: Record<string, string>;
  minimum_chrome_version?: string;
  browser_specific_settings?: {
    gecko?: { id?: string; strict_min_version?: string };
  };
}

function readManifest(name: 'manifest.json' | 'manifest.firefox.json'): Manifest {
  return JSON.parse(
    readFileSync(path.resolve(process.cwd(), 'public', name), 'utf8')
  ) as Manifest;
}

const chromeManifest = readManifest('manifest.json');
const firefoxManifest = readManifest('manifest.firefox.json');

describe('Firefox manifest', () => {
  it('matches the Chrome extension identity and version', () => {
    expect(firefoxManifest.manifest_version).toBe(3);
    expect(firefoxManifest.name).toBe(chromeManifest.name);
    expect(firefoxManifest.version).toBe(chromeManifest.version);
    expect(firefoxManifest.description).toBe(chromeManifest.description);
  });

  it('uses a Firefox background event page instead of a service worker', () => {
    expect(firefoxManifest.background.service_worker).toBeUndefined();
    expect(firefoxManifest.background.scripts).toEqual(['background.js']);
    expect(firefoxManifest.minimum_chrome_version).toBeUndefined();
  });

  it('declares a stable add-on id and minimum Firefox version', () => {
    const gecko = firefoxManifest.browser_specific_settings?.gecko;
    expect(gecko?.id).toMatch(/@/);
    expect(Number(gecko?.strict_min_version?.split('.')[0])).toBeGreaterThanOrEqual(109);
  });

  it('keeps permissions, host access, content script and icons in sync', () => {
    expect(firefoxManifest.permissions).toEqual(chromeManifest.permissions);
    expect(firefoxManifest.host_permissions).toEqual(chromeManifest.host_permissions);
    expect(firefoxManifest.content_scripts).toEqual(chromeManifest.content_scripts);
    expect(firefoxManifest.action).toEqual(chromeManifest.action);
    expect(firefoxManifest.icons).toEqual(chromeManifest.icons);
  });
});

describe('extensionApi', () => {
  const globals = globalThis as unknown as {
    browser?: typeof chrome;
    chrome?: typeof chrome;
  };

  afterEach(() => {
    delete globals.browser;
    delete globals.chrome;
  });

  it('prefers the promise-based browser namespace exposed by Firefox', () => {
    const browserApi = { marker: 'browser' } as unknown as typeof chrome;
    const chromeApi = { marker: 'chrome' } as unknown as typeof chrome;
    globals.browser = browserApi;
    globals.chrome = chromeApi;

    expect(extensionApi()).toBe(browserApi);
  });

  it('falls back to the chrome namespace in Chromium browsers', () => {
    const chromeApi = { marker: 'chrome' } as unknown as typeof chrome;
    globals.chrome = chromeApi;

    expect(extensionApi()).toBe(chromeApi);
  });

  it('throws a clear error when no extension API exists', () => {
    expect(() => extensionApi()).toThrow('WebExtension APIs are not available');
  });
});
