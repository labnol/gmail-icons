import { parse } from 'tldts';

export interface DomainInfo {
  /** Normalized full email address */
  email: string;
  /** Full hostname after '@' (e.g. mail.amazon.co.uk) */
  hostname: string;
  /** Registrable root domain using the Public Suffix List (e.g. amazon.co.uk) */
  domain: string;
  /** True when the sender uses an IDN / punycode label (`xn--`) */
  isPunycode: boolean;
  /** True when the domain is a widely used free webmail provider */
  isFreeWebmail: boolean;
}

export const FREE_WEBMAIL_DOMAINS = new Set<string>([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'yahoo.com',
  'yahoo.co.uk',
  'yahoo.co.in',
  'ymail.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'gmx.com',
  'gmx.net',
  'mail.com',
  'fastmail.com',
  'rediffmail.com',
]);

/**
 * Extracts and parses sender domain information using the full Public Suffix List
 * via `tldts`. Fixes the legacy v4 bug where domains like `news.bbc.co.uk` or
 * `mail.gov.au` were not collapsed to their true registrable domain.
 */
export function extractDomainInfo(email: string): DomainInfo | null {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0 || atIndex === normalized.length - 1) return null;

  const hostname = normalized
    .slice(atIndex + 1)
    .replace(/^[<>\s]+|[<>\s.]+$/g, '');
  if (!hostname || !hostname.includes('.') || hostname.includes(' ')) return null;

  const parsed = parse(hostname, { allowPrivateDomains: false });
  const domain = parsed.domain || hostname;
  if (!domain || !domain.includes('.')) return null;

  const isPunycode = hostname.split('.').some((label) => label.startsWith('xn--'));
  return {
    email: normalized,
    hostname,
    domain,
    isPunycode,
    isFreeWebmail: FREE_WEBMAIL_DOMAINS.has(domain),
  };
}

/**
 * Produces a deterministic, accessible monogram badge color for a domain
 * when a real favicon is unavailable or returns Google's generic grey globe.
 */
export const MONOGRAM_PALETTE = [
  '#1967d2', // Blue
  '#d93025', // Coral red
  '#188038', // Emerald
  '#b06000', // Amber
  '#8430ce', // Violet
  '#007b83', // Teal
  '#c5221f', // Crimson
  '#3949ab', // Indigo
  '#0b8043', // Forest
  '#ad1457', // Magenta
] as const;

export function getMonogramStyle(domain: string): { letter: string; background: string } {
  const clean = domain.trim().toLowerCase();
  const letter = (clean.replace(/^www\./, '').match(/[a-z0-9]/)?.[0] ?? '?').toUpperCase();
  let hash = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const index = Math.abs(hash) % MONOGRAM_PALETTE.length;
  return {
    letter,
    background: MONOGRAM_PALETTE[index] ?? MONOGRAM_PALETTE[0],
  };
}

/**
 * Builds the Google S2 favicon endpoint URL at 64px (crisp on Retina displays,
 * and allows detecting the 16x16 generic globe fallback via `naturalWidth`).
 */
export function buildFaviconUrl(domain: string): string {
  const encoded = encodeURIComponent(domain.trim().toLowerCase());
  return `https://www.google.com/s2/favicons?domain=${encoded}&sz=64`;
}
