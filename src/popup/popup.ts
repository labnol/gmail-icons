import { extensionApi } from '../shared/browser';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  normalizeDomainInput,
  normalizeDomainList,
  saveSettings,
  type ExtensionSettings,
  type PillStyle,
} from '../shared/settings';

const SVG_NS = 'http://www.w3.org/2000/svg';
const DOMAIN_LIST_KINDS = ['vip', 'hidden'] as const;
type DomainListKind = (typeof DOMAIN_LIST_KINDS)[number];

interface DomainListConfig {
  key: 'vipDomains' | 'hiddenDomains';
  oppositeKey: 'hiddenDomains' | 'vipDomains';
  tabCountId: string;
  listId: string;
  emptyId: string;
  suggestionsId: string;
  chipsId: string;
  formId: string;
  inputId: string;
  itemClass: string;
  chipClass: string;
  removeLabel: (domain: string) => string;
  chipTitle: (domain: string) => string;
  addedStatus: (domain: string) => string;
  removedStatus: (domain: string) => string;
}

const DOMAIN_LIST_CONFIG: Record<DomainListKind, DomainListConfig> = {
  vip: {
    key: 'vipDomains',
    oppositeKey: 'hiddenDomains',
    tabCountId: 'tab-vip-count',
    listId: 'list-vip',
    emptyId: 'empty-vip',
    suggestionsId: 'vip-suggestions',
    chipsId: 'vip-suggestion-chips',
    formId: 'form-vip',
    inputId: 'input-vip',
    itemClass: 'domain-item is-vip',
    chipClass: 'chip-btn chip-btn-vip',
    removeLabel: (d) => `Remove ${d} from VIP domains`,
    chipTitle: (d) => `Star ${d} as VIP`,
    addedStatus: (d) => `Starred ${d}`,
    removedStatus: (d) => `Removed ${d}`,
  },
  hidden: {
    key: 'hiddenDomains',
    oppositeKey: 'vipDomains',
    tabCountId: 'tab-hidden-count',
    listId: 'list-hidden',
    emptyId: 'empty-hidden',
    suggestionsId: 'hidden-suggestions',
    chipsId: 'hidden-suggestion-chips',
    formId: 'form-hidden',
    inputId: 'input-hidden',
    itemClass: 'domain-item',
    chipClass: 'chip-btn chip-btn-hide',
    removeLabel: (d) => `Remove ${d} from hidden domains`,
    chipTitle: (d) => `Hide badges for ${d}`,
    addedStatus: (d) => `Hidden ${d}`,
    removedStatus: (d) => `Showing ${d} again`,
  },
};

let currentSettings: ExtensionSettings = { ...DEFAULT_SETTINGS };
let statusTimer: number | null = null;
let inboxDomains: string[] = [];

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

function showStatus(message: string): void {
  const statusEl = $('status');
  statusEl.textContent = message;
  statusEl.classList.add('visible');
  if (statusTimer !== null) {
    window.clearTimeout(statusTimer);
  }
  statusTimer = window.setTimeout(() => {
    statusEl.classList.remove('visible');
  }, 1600);
}

function createChipIcon(kind: DomainListKind): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '11');
  svg.setAttribute('height', '11');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  if (kind === 'vip') {
    path.setAttribute(
      'd',
      'M8 1.5l1.95 3.96 4.37.63-3.16 3.08.75 4.35L8 11.46l-3.91 2.06.75-4.35L1.68 6.09l4.37-.63L8 1.5z'
    );
    path.setAttribute('fill', 'currentColor');
  } else {
    path.setAttribute(
      'd',
      'M2.2 2.2l11.6 11.6M6.6 6.6a2 2 0 002.8 2.8M4.2 4.9C2.9 5.8 2 7 1.5 8c1.2 2.4 3.7 4.2 6.5 4.2 1 0 2-.2 2.9-.6M9.5 3.9C9 3.8 8.5 3.8 8 3.8c-1 0-1.9.2-2.7.5M11.8 11.1c1.3-.9 2.2-2 2.7-3.1-1-2-2.9-3.5-5.1-4'
    );
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.4');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
  }
  svg.appendChild(path);
  return svg;
}

function updatePreview(): void {
  const badge = $('preview-badge');
  const dot = badge.querySelector<HTMLElement>('.preview-dot');
  const text = badge.querySelector<HTMLElement>('.preview-domain');

  badge.hidden = !currentSettings.showIcons && !currentSettings.showDomainText;
  badge.className = 'preview-badge';
  badge.classList.add(`style-${currentSettings.pillStyle}`);
  if (!currentSettings.enabled) badge.classList.add('is-disabled');
  if (currentSettings.showIcons && !currentSettings.showDomainText) {
    badge.classList.add('icon-only');
  } else if (!currentSettings.showIcons && currentSettings.showDomainText) {
    badge.classList.add('text-only');
  }

  if (dot) dot.hidden = !currentSettings.showIcons;
  if (text) text.hidden = !currentSettings.showDomainText;
}

function renderDomainList(kind: DomainListKind): void {
  const config = DOMAIN_LIST_CONFIG[kind];
  const domains = currentSettings[config.key];
  const countEl = $(config.tabCountId);
  const listEl = $(config.listId);
  const emptyEl = $(config.emptyId);

  countEl.textContent = String(domains.length);
  countEl.hidden = domains.length === 0;
  listEl.innerHTML = '';

  if (domains.length === 0) {
    listEl.hidden = true;
    emptyEl.hidden = false;
    return;
  }

  listEl.hidden = false;
  emptyEl.hidden = true;

  for (const domain of domains) {
    const li = document.createElement('li');
    li.className = config.itemClass;

    const span = document.createElement('span');
    span.className = 'domain-item-name';
    span.textContent = domain;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn-remove';
    removeBtn.textContent = '×';
    removeBtn.setAttribute('aria-label', config.removeLabel(domain));
    removeBtn.addEventListener('click', () => {
      void removeDomain(kind, domain);
    });

    li.append(span, removeBtn);
    listEl.appendChild(li);
  }
}

function renderSuggestions(kind: DomainListKind): void {
  const config = DOMAIN_LIST_CONFIG[kind];
  const container = $(config.suggestionsId);
  const chips = $(config.chipsId);
  const existing = new Set(currentSettings[config.key]);
  const available = inboxDomains.filter((d) => !existing.has(d)).slice(0, 6);

  chips.innerHTML = '';
  if (available.length === 0) {
    container.hidden = true;
    return;
  }

  container.hidden = false;
  for (const domain of available) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = config.chipClass;
    btn.title = config.chipTitle(domain);
    btn.setAttribute('aria-label', btn.title);

    const label = document.createElement('span');
    label.textContent = domain;

    btn.append(createChipIcon(kind), label);
    btn.addEventListener('click', () => {
      void addDomain(kind, domain);
    });
    chips.appendChild(btn);
  }
}

function syncUi(): void {
  $<HTMLInputElement>('toggle-enabled').checked = currentSettings.enabled;
  $<HTMLInputElement>('toggle-icons').checked = currentSettings.showIcons;
  $<HTMLInputElement>('toggle-text').checked = currentSettings.showDomainText;
  $<HTMLInputElement>('toggle-webmail').checked = currentSettings.showFreeWebmail;

  document.querySelectorAll<HTMLInputElement>('input[name="pillStyle"]').forEach((radio) => {
    radio.checked = radio.value === currentSettings.pillStyle;
  });

  for (const kind of DOMAIN_LIST_KINDS) {
    renderDomainList(kind);
    renderSuggestions(kind);
  }
  updatePreview();
}

async function applyPatch(
  patch: Partial<ExtensionSettings>,
  feedback = 'Updated live in Gmail'
): Promise<void> {
  try {
    currentSettings = await saveSettings(patch);
    syncUi();
    showStatus(feedback);
  } catch (error) {
    console.error('[Gmail Sender Icons] Save failed:', error);
    showStatus('Could not save setting');
  }
}

async function addDomain(kind: DomainListKind, raw: string): Promise<void> {
  const clean = normalizeDomainInput(raw);
  if (!clean || !clean.includes('.')) {
    showStatus('Enter a valid domain (e.g. stripe.com)');
    return;
  }

  const config = DOMAIN_LIST_CONFIG[kind];
  await applyPatch(
    {
      [config.key]: normalizeDomainList([clean, ...currentSettings[config.key]]),
      [config.oppositeKey]: currentSettings[config.oppositeKey].filter((d) => d !== clean),
    } as Partial<ExtensionSettings>,
    config.addedStatus(clean)
  );
}

async function removeDomain(kind: DomainListKind, domain: string): Promise<void> {
  const config = DOMAIN_LIST_CONFIG[kind];
  await applyPatch(
    {
      [config.key]: currentSettings[config.key].filter((d) => d !== domain),
    } as Partial<ExtensionSettings>,
    config.removedStatus(domain)
  );
}

function initTabs(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

  const activate = (target: HTMLButtonElement) => {
    for (const tab of tabs) {
      const selected = tab === target;
      tab.setAttribute('aria-selected', String(selected));
      tab.classList.toggle('active', selected);
    }
    const controls = target.getAttribute('aria-controls');
    for (const panel of panels) {
      panel.hidden = panel.id !== controls;
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const target = tabs[(index + offset + tabs.length) % tabs.length];
      if (!target) return;
      target.focus();
      activate(target);
    });
  });
}

async function loadInboxDomainSuggestions(): Promise<void> {
  try {
    const api = extensionApi();
    const [tab] = await api.tabs.query({
      active: true,
      currentWindow: true,
      url: 'https://mail.google.com/*',
    });
    if (!tab?.id) return;
    const response = (await api.tabs.sendMessage(tab.id, { type: 'GET_PAGE_DOMAINS' })) as
      | { domains?: { domain: string; count: number }[] }
      | undefined;
    if (Array.isArray(response?.domains)) {
      inboxDomains = response.domains.map((entry) => entry.domain);
      for (const kind of DOMAIN_LIST_KINDS) {
        renderSuggestions(kind);
      }
    }
  } catch {
    // Active tab isn't Gmail or content script isn't injected.
  }
}

function bindControls(): void {
  const bindings: [string, keyof ExtensionSettings][] = [
    ['toggle-enabled', 'enabled'],
    ['toggle-icons', 'showIcons'],
    ['toggle-text', 'showDomainText'],
    ['toggle-webmail', 'showFreeWebmail'],
  ];

  for (const [id, key] of bindings) {
    $<HTMLInputElement>(id).addEventListener('change', (event) => {
      const checked = (event.currentTarget as HTMLInputElement).checked;
      void applyPatch({ [key]: checked } as Partial<ExtensionSettings>);
    });
  }

  document.querySelectorAll<HTMLInputElement>('input[name="pillStyle"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        void applyPatch({ pillStyle: radio.value as PillStyle });
      }
    });
  });

  for (const kind of DOMAIN_LIST_KINDS) {
    const config = DOMAIN_LIST_CONFIG[kind];
    $(config.formId).addEventListener('submit', (event) => {
      event.preventDefault();
      const input = $<HTMLInputElement>(config.inputId);
      const value = input.value;
      input.value = '';
      void addDomain(kind, value);
    });
  }
}

async function init(): Promise<void> {
  initTabs();
  bindControls();

  try {
    currentSettings = await loadSettings();
  } catch (error) {
    console.error('[Gmail Sender Icons] Load failed:', error);
    showStatus('Could not load settings');
  }

  syncUi();
  void loadInboxDomainSuggestions();
}

document.addEventListener('DOMContentLoaded', () => {
  void init();
});
