import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  matchesDomainList,
  normalizeDomainInput,
  normalizeDomainList,
  sanitizeSettings,
} from '../src/shared/settings';

describe('sanitizeSettings', () => {
  it('migrates legacy v4 keys seamlessly', () => {
    const migrated = sanitizeSettings({ icons: false, text: true });
    expect(migrated.showIcons).toBe(false);
    expect(migrated.showDomainText).toBe(true);
    expect(migrated.enabled).toBe(true);
  });

  it('prefers v5 keys over legacy v4 keys when both exist', () => {
    const migrated = sanitizeSettings({ icons: false, showIcons: true, text: false, showDomainText: true });
    expect(migrated.showIcons).toBe(true);
    expect(migrated.showDomainText).toBe(true);
  });

  it('accepts the high contrast pillStyle', () => {
    expect(sanitizeSettings({ pillStyle: 'contrast' }).pillStyle).toBe('contrast');
  });

  it('falls back safely on invalid pillStyle and malformed lists', () => {
    const res = sanitizeSettings({ pillStyle: 'neon' as unknown as string, vipDomains: 'bad' });
    expect(res.pillStyle).toBe(DEFAULT_SETTINGS.pillStyle);
    expect(res.vipDomains).toEqual([]);
  });
});

describe('domain list helpers', () => {
  it('normalizes URLs, emails, www prefixes, and trailing slashes', () => {
    expect(normalizeDomainInput('  https://www.Stripe.com/dashboard  ')).toBe('stripe.com');
    expect(normalizeDomainInput('Alice@Mail.GitHub.com')).toBe('mail.github.com');
  });

  it('deduplicates and removes invalid domain entries', () => {
    expect(normalizeDomainList(['stripe.com', 'STRIPE.COM', 'localhost', 'https://linear.app/'])).toEqual([
      'stripe.com',
      'linear.app',
    ]);
  });

  it('matches exact domain and subdomains', () => {
    expect(matchesDomainList('mail.stripe.com', ['stripe.com'])).toBe(true);
    expect(matchesDomainList('stripe.com', ['stripe.com'])).toBe(true);
    expect(matchesDomainList('notstripe.com', ['stripe.com'])).toBe(false);
  });

  it('matches subdomain entries against sender hostnames (regression: newsletters.example.com)', () => {
    expect(matchesDomainList('newsletters.example.com', ['newsletters.example.com'])).toBe(true);
    expect(matchesDomainList('eu.newsletters.example.com', ['newsletters.example.com'])).toBe(true);
    expect(matchesDomainList('example.com', ['newsletters.example.com'])).toBe(false);
    expect(matchesDomainList('billing.example.com', ['newsletters.example.com'])).toBe(false);
  });
});
