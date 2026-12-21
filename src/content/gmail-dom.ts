import { extractDomainInfo, type DomainInfo } from '../shared/domain';

export interface ParsedThreadRow {
  row: HTMLTableRowElement;
  senderName: string;
  senderEmail: string;
  info: DomainInfo;
  badgeAnchor: HTMLElement;
}

const ROW_SELECTOR = 'tr.zA';

export function detectUserEmail(): string | null {
  const candidates = [
    document
      .querySelector<HTMLElement>('a[aria-label*="Google Account:"][aria-label*="@"]')
      ?.getAttribute('aria-label'),
    document
      .querySelector<HTMLElement>('a[href*="accounts.google.com"][aria-label*="@"]')
      ?.getAttribute('aria-label'),
    document
      .querySelector<HTMLElement>('[data-hovercard-id*="@"]')
      ?.getAttribute('data-hovercard-id'),
  ];

  for (const label of candidates) {
    if (!label) continue;
    const match = label.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (match?.[0]) return match[0].toLowerCase();
  }
  return null;
}

/** Prefers the first contact other than the signed-in user so self-replies show the other sender. */
export function pickSenderFromRow(
  row: Element,
  userEmail: string | null
): { email: string; name: string } | null {
  const emailNodes = Array.from(
    row.querySelectorAll<HTMLElement>('span[email], [data-hovercard-id*="@"]')
  );
  const contacts: { email: string; name: string }[] = [];

  for (const node of emailNodes) {
    const rawEmail = (
      node.getAttribute('email') ||
      node.getAttribute('data-hovercard-id') ||
      ''
    )
      .trim()
      .toLowerCase();
    if (!rawEmail.includes('@')) continue;

    const rawName = (node.getAttribute('name') || node.textContent || '').trim();
    contacts.push({ email: rawEmail, name: rawName });
  }

  if (contacts.length === 0) return null;

  if (userEmail) {
    const external = contacts.find((c) => c.email !== userEmail);
    if (external) return external;
  }

  return contacts[0] ?? null;
}

export function findBadgeAnchor(row: Element): HTMLElement | null {
  return (
    row.querySelector<HTMLElement>('.xT') ??
    row.querySelector<HTMLElement>('.y6') ??
    row.querySelector<HTMLElement>('span.bog')?.parentElement ??
    null
  );
}

export function parseThreadRow(
  row: HTMLTableRowElement,
  userEmail: string | null
): ParsedThreadRow | null {
  const contact = pickSenderFromRow(row, userEmail);
  if (!contact) return null;

  const info = extractDomainInfo(contact.email);
  if (!info) return null;

  const badgeAnchor = findBadgeAnchor(row);
  if (!badgeAnchor) return null;

  return {
    row,
    senderName: contact.name,
    senderEmail: contact.email,
    info,
    badgeAnchor,
  };
}

export function queryThreadRows(): HTMLTableRowElement[] {
  return Array.from(document.querySelectorAll<HTMLTableRowElement>(ROW_SELECTOR));
}

export function filterGmailByDomain(domain: string): void {
  const query = `from:@${domain}`;
  const encoded = encodeURIComponent(query);

  const searchInput = document.querySelector<HTMLInputElement>(
    'input[name="q"][aria-label*="Search"], form[role="search"] input[name="q"]'
  );
  if (searchInput) {
    searchInput.value = query;
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  window.location.hash = `#search/${encoded}`;
}

export function isGmailDarkMode(): boolean {
  const candidates = [document.querySelector<HTMLElement>('div[role="main"]'), document.body];
  for (const el of candidates) {
    if (!el) continue;
    const match = getComputedStyle(el)
      .backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) continue;
    const alpha = match[4] !== undefined ? Number(match[4]) : 1;
    if (alpha === 0) continue;
    const luminance =
      (0.299 * Number(match[1]) + 0.587 * Number(match[2]) + 0.114 * Number(match[3])) / 255;
    return luminance < 0.45;
  }
  return false;
}
