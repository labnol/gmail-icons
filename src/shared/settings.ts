import { extensionApi } from './browser';

export const PILL_STYLES = ['subtle', 'outline', 'plain', 'contrast'] as const;
export type PillStyle = (typeof PILL_STYLES)[number];

export interface ExtensionSettings {
  enabled: boolean;
  showIcons: boolean;
  showDomainText: boolean;
  showFreeWebmail: boolean;
  pillStyle: PillStyle;
  vipDomains: string[];
  hiddenDomains: string[];
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  showIcons: true,
  showDomainText: true,
  showFreeWebmail: true,
  pillStyle: 'subtle',
  vipDomains: [],
  hiddenDomains: [],
};

/** Legacy v4 and retired v5 keys removed once on install/update. */
export const LEGACY_SETTINGS_KEYS = [
  'icons',
  'text',
  'highlightVip',
  'spoofingAlerts',
  'clickToFilter',
  'monogramFallback',
] as const;

const MAX_DOMAIN_LIST_ITEMS = 150;

function readBool(
  raw: Partial<Record<string, unknown>>,
  key: string,
  fallback: boolean
): boolean {
  const value = raw[key];
  return typeof value === 'boolean' ? value : fallback;
}

export function normalizeDomainInput(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return '';
  const afterAt = trimmed.includes('@') ? (trimmed.split('@').pop() ?? '') : trimmed;
  const withoutProtocol = afterAt.replace(/^https?:\/\//, '');
  const withoutPath = withoutProtocol.split(/[/?#]/)[0] ?? '';
  const withoutEdgeDots = withoutPath.replace(/^\.+/, '').replace(/\.+$/, '');
  return withoutEdgeDots.replace(/^www\./, '');
}

export function normalizeDomainList(list: readonly string[]): string[] {
  const seen = new Set<string>();
  for (const entry of list) {
    const clean = normalizeDomainInput(entry);
    if (clean && clean.includes('.')) {
      seen.add(clean);
      if (seen.size >= MAX_DOMAIN_LIST_ITEMS) break;
    }
  }
  return Array.from(seen);
}

function isPillStyle(value: unknown): value is PillStyle {
  return typeof value === 'string' && (PILL_STYLES as readonly string[]).includes(value);
}

/** Normalizes raw storage data and maps legacy v4 keys (`icons`, `text`). */
export function sanitizeSettings(raw: Partial<Record<string, unknown>>): ExtensionSettings {
  const pillStyle: PillStyle = isPillStyle(raw.pillStyle)
    ? raw.pillStyle
    : DEFAULT_SETTINGS.pillStyle;

  const readDomainList = (value: unknown): string[] =>
    Array.isArray(value)
      ? normalizeDomainList(value.filter((v): v is string => typeof v === 'string'))
      : [];

  return {
    enabled: readBool(raw, 'enabled', DEFAULT_SETTINGS.enabled),
    showIcons: readBool(raw, 'showIcons', readBool(raw, 'icons', DEFAULT_SETTINGS.showIcons)),
    showDomainText: readBool(
      raw,
      'showDomainText',
      readBool(raw, 'text', DEFAULT_SETTINGS.showDomainText)
    ),
    showFreeWebmail: readBool(raw, 'showFreeWebmail', DEFAULT_SETTINGS.showFreeWebmail),
    pillStyle,
    vipDomains: readDomainList(raw.vipDomains),
    hiddenDomains: readDomainList(raw.hiddenDomains),
  };
}

export async function loadSettings(): Promise<ExtensionSettings> {
  const raw = await extensionApi().storage.sync.get(null);
  return sanitizeSettings(raw);
}

export async function saveSettings(
  patch: Partial<ExtensionSettings>
): Promise<ExtensionSettings> {
  const current = await loadSettings();
  const next = sanitizeSettings({ ...current, ...patch });
  await extensionApi().storage.sync.set(next);
  return next;
}

export function matchesDomainList(hostname: string, list: readonly string[]): boolean {
  const target = hostname.toLowerCase();
  return list.some((entry) => target === entry || target.endsWith(`.${entry}`));
}
