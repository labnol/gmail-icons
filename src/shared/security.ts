import { extractDomainInfo, type DomainInfo } from './domain';

export type SecurityAlertReason =
  | 'punycode'
  | 'display-name-mismatch'
  | 'brand-impersonation';

export interface SecurityCheckResult {
  isSuspicious: boolean;
  reason: SecurityAlertReason | null;
  message: string | null;
}

const NO_ALERT: SecurityCheckResult = {
  isSuspicious: false,
  reason: null,
  message: null,
};

/**
 * Commonly impersonated brands and their legitimate parent/alias domains.
 * Checked only when the sender's visible display name explicitly mentions the
 * brand or embeds a domain-like string that does not match the actual sender.
 */
const BRAND_DOMAINS: Readonly<Record<string, readonly string[]>> = {
  paypal: ['paypal.com', 'paypal.co.uk', 'paypal.me'],
  amazon: ['amazon.com', 'amazon.co.uk', 'amazon.in', 'amazon.de', 'amazon.ca', 'amazon.co.jp', 'amazon.fr', 'amazon.es', 'amazon.it', 'amazon.com.au', 'amazonaws.com', 'aws.amazon.com'],
  apple: ['apple.com', 'icloud.com', 'appleid.apple.com', 'itunes.com'],
  google: ['google.com', 'googlemail.com', 'youtube.com', 'gmail.com', 'accounts.google.com'],
  microsoft: ['microsoft.com', 'outlook.com', 'office.com', 'live.com', 'xbox.com', 'linkedin.com'],
  netflix: ['netflix.com'],
  stripe: ['stripe.com'],
  github: ['github.com'],
  dropbox: ['dropbox.com', 'dropboxmail.com'],
  docusign: ['docusign.com', 'docusign.net'],
  chase: ['chase.com', 'jpmorgan.com'],
  bankofamerica: ['bankofamerica.com', 'bofa.com'],
  wellsfargo: ['wellsfargo.com'],
  citibank: ['citi.com', 'citibank.com'],
  fedex: ['fedex.com'],
  ups: ['ups.com'],
  usps: ['usps.com'],
  dhl: ['dhl.com'],
  coinbase: ['coinbase.com'],
  binance: ['binance.com'],
};

/**
 * Matches domain-like tokens (including multi-part public suffixes like
 * `amazon.co.uk` or `mail.paypal.com`) inside the sender display name.
 */
const EMBEDDED_DOMAIN_REGEX =
  /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|org|net|io|co|gov|edu|bank|me|app|dev|uk|in|de|ca|au|fr|jp|xyz|info|biz|tv)\b/gi;

/**
 * Detects obvious phishing/spoofing signals directly in the Gmail thread row:
 * 1. Punycode / IDN homograph domains (`xn--...`).
 * 2. Display name that contains a different email/domain (e.g. `"billing@apple.com" <x@bad.net>`).
 * 3. Free-webmail or unrelated domain pretending to be a high-trust brand with urgent/official keywords.
 */
export function detectSpoofing(
  displayName: string,
  info: DomainInfo
): SecurityCheckResult {
  if (info.isPunycode) {
    return {
      isSuspicious: true,
      reason: 'punycode',
      message: `Lookalike domain warning: "${info.hostname}" uses internationalized characters (punycode). Verify the sender before clicking links.`,
    };
  }

  const trimmedName = displayName.trim().toLowerCase();
  if (!trimmedName) return NO_ALERT;

  // 1. Embedded domain inside the sender display name that doesn't match actual domain
  const embeddedMatches = trimmedName.matchAll(EMBEDDED_DOMAIN_REGEX);
  for (const match of embeddedMatches) {
    const rawCandidate = match[0].toLowerCase();
    const parsedCandidate = extractDomainInfo(`check@${rawCandidate}`);
    const embeddedDomain = parsedCandidate?.domain ?? rawCandidate;
    if (
      embeddedDomain &&
      embeddedDomain !== info.domain &&
      !info.hostname.endsWith(`.${embeddedDomain}`)
    ) {
      return {
        isSuspicious: true,
        reason: 'display-name-mismatch',
        message: `Sender name references "${embeddedDomain}", but this email actually came from "${info.domain}".`,
      };
    }
  }

  // 2. Brand impersonation when sender uses a free webmail account or unrelated domain
  const normalizedWords = trimmedName.replace(/[^a-z0-9\s]/g, ' ');
  for (const [brandKey, legitDomains] of Object.entries(BRAND_DOMAINS)) {
    const brandPattern =
      brandKey === 'bankofamerica'
        ? /\bbank of america\b/
        : brandKey === 'wellsfargo'
          ? /\bwells fargo\b/
          : new RegExp(`\\b${brandKey}\\b`);

    if (!brandPattern.test(normalizedWords)) continue;

    const isLegit = legitDomains.some(
      (legit) => info.domain === legit || info.hostname.endsWith(`.${legit}`)
    );
    if (isLegit) continue;

    // Require either free webmail or security/account impersonation wording to cut false positives
    const hasOfficialCue =
      info.isFreeWebmail ||
      /\b(support|security|billing|account|verify|verification|alert|team|service|helpdesk|invoice|admin|no-?reply|wallet|fraud)\b/.test(
        normalizedWords
      );

    if (hasOfficialCue) {
      return {
        isSuspicious: true,
        reason: 'brand-impersonation',
        message: `Possible impersonation: sender name mentions "${brandKey}" but was sent from "${info.domain}".`,
      };
    }
  }

  return NO_ALERT;
}
