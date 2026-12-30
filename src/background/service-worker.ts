import { extensionApi } from '../shared/browser';
import { DEFAULT_SETTINGS, LEGACY_SETTINGS_KEYS, sanitizeSettings } from '../shared/settings';

/**
 * Lightweight, ephemeral MV3 background script.
 * - Zero global mutable state (survives termination cleanly).
 * - Migrates legacy v4 and retired v5 storage keys on install/update.
 */
const api = extensionApi();

api.runtime.onInstalled.addListener(async (details) => {
  try {
    const rawSync = await api.storage.sync.get(null);
    const hasLegacyKeys = LEGACY_SETTINGS_KEYS.some((key) => key in rawSync);
    const migrated = sanitizeSettings(rawSync);

    if (details.reason === 'install' || hasLegacyKeys || Object.keys(rawSync).length === 0) {
      await api.storage.sync.set({ ...DEFAULT_SETTINGS, ...migrated });
      if (hasLegacyKeys) {
        await api.storage.sync.remove([...LEGACY_SETTINGS_KEYS]);
      }
    }
  } catch (error) {
    console.error('[Gmail Sender Icons] onInstalled error:', error);
  }
});
