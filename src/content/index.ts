import { extensionApi } from '../shared/browser';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  matchesDomainList,
  sanitizeSettings,
  type ExtensionSettings,
} from '../shared/settings';
import { detectSpoofing } from '../shared/security';
import {
  detectUserEmail,
  filterGmailByDomain,
  isGmailDarkMode,
  parseThreadRow,
  queryThreadRows,
} from './gmail-dom';
import { BADGE_CLASS, clearBadgeFromRow, createSenderBadge } from './badge';

const OBSERVER_DEBOUNCE_MS = 80;

let settings: ExtensionSettings = { ...DEFAULT_SETTINGS };
let userEmail: string | null = null;
let darkMode = false;
let observer: MutationObserver | null = null;
let debounceTimer: number | null = null;
let scanFrameId: number | null = null;

function buildSignature(email: string, s: ExtensionSettings, isDark: boolean): string {
  return JSON.stringify({ email, isDark, ...s });
}

function processSingleRow(row: HTMLTableRowElement): void {
  if (!settings.enabled || (!settings.showIcons && !settings.showDomainText)) {
    clearBadgeFromRow(row);
    return;
  }

  const parsed = parseThreadRow(row, userEmail);
  if (!parsed) return;

  const signature = buildSignature(parsed.info.email, settings, darkMode);
  if (
    row.getAttribute('data-gsi-signature') === signature &&
    row.querySelector(`.${BADGE_CLASS}`)
  ) {
    return;
  }

  clearBadgeFromRow(row);

  if (!settings.showFreeWebmail && parsed.info.isFreeWebmail) {
    row.setAttribute('data-gsi-signature', signature);
    return;
  }

  if (matchesDomainList(parsed.info.hostname, settings.hiddenDomains)) {
    row.setAttribute('data-gsi-signature', signature);
    return;
  }

  const isVip = matchesDomainList(parsed.info.hostname, settings.vipDomains);
  const security = detectSpoofing(parsed.senderName, parsed.info);

  const badge = createSenderBadge({
    info: parsed.info,
    settings,
    isVip,
    security,
    darkMode,
    onFilterClick: filterGmailByDomain,
  });

  parsed.badgeAnchor.insertBefore(badge, parsed.badgeAnchor.firstChild);
  row.setAttribute('data-gsi-signature', signature);
}

function runScan(): void {
  try {
    userEmail = userEmail ?? detectUserEmail();
    darkMode = isGmailDarkMode();
    for (const row of queryThreadRows()) {
      processSingleRow(row);
    }
  } catch (error) {
    console.error('[Gmail Sender Icons] Scan error:', error);
  }
}

function scheduleScan(): void {
  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
  }
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    if (scanFrameId !== null) {
      window.cancelAnimationFrame(scanFrameId);
    }
    scanFrameId = window.requestAnimationFrame(() => {
      scanFrameId = null;
      runScan();
    });
  }, OBSERVER_DEBOUNCE_MS);
}

function startObserver(): void {
  if (observer) return;
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.addedNodes.length === 0) continue;
      // Ignore DOM mutations caused by our own badge insertions to prevent observer loops.
      const hasExternalNode = Array.from(mutation.addedNodes).some(
        (node) =>
          node instanceof Element &&
          !node.classList.contains(BADGE_CLASS) &&
          !node.closest(`.${BADGE_CLASS}`)
      );
      if (hasExternalNode) {
        scheduleScan();
        return;
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

function listenForSettingsUpdates(): void {
  extensionApi().storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'sync') return;
    const merged: Record<string, unknown> = { ...settings };
    for (const [key, change] of Object.entries(changes)) {
      if (change.newValue === undefined) {
        delete merged[key];
      } else {
        merged[key] = change.newValue;
      }
    }
    settings = sanitizeSettings(merged);
    scheduleScan();
  });
}

function listenForMessages(): void {
  extensionApi().runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== 'GET_PAGE_DOMAINS') return false;

    const counts = new Map<string, number>();
    for (const row of queryThreadRows()) {
      const domain = row.querySelector<HTMLElement>(`.${BADGE_CLASS}`)?.getAttribute('data-gsi-domain');
      if (domain) {
        counts.set(domain, (counts.get(domain) ?? 0) + 1);
      }
    }
    const domains = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([domain, count]) => ({ domain, count }));
    sendResponse({ domains });
    return false;
  });
}

async function init(): Promise<void> {
  try {
    settings = await loadSettings();
    listenForSettingsUpdates();
    listenForMessages();
    startObserver();

    window.addEventListener('hashchange', scheduleScan);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', scheduleScan);

    runScan();
  } catch (error) {
    console.error('[Gmail Sender Icons] Initialization error:', error);
  }
}

void init();
