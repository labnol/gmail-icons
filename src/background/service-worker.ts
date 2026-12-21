import { DEFAULT_SETTINGS, LEGACY_SETTINGS_KEYS, sanitizeSettings } from '../shared/settings';

/**
 * Lightweight, ephemeral MV3 service worker.
 * - Zero global mutable state (survives termination cleanly).
 * - Migrates legacy v4 and retired v5 storage keys on install/update.
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  try {
    const rawSync = await chrome.storage.sync.get(null);
    const hasLegacyKeys = LEGACY_SETTINGS_KEYS.some((key) => key in rawSync);
    const migrated = sanitizeSettings(rawSync);

    if (details.reason === 'install' || hasLegacyKeys || Object.keys(rawSync).length === 0) {
      await chrome.storage.sync.set({ ...DEFAULT_SETTINGS, ...migrated });
      if (hasLegacyKeys) {
        await chrome.storage.sync.remove([...LEGACY_SETTINGS_KEYS]);
      }
    }
  } catch (error) {
    console.error('[Gmail Sender Icons] onInstalled error:', error);
  }
});
