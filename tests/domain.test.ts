import { describe, expect, it } from 'vitest';
import { buildFaviconUrl, extractDomainInfo, getMonogramStyle } from '../src/shared/domain';

describe('extractDomainInfo', () => {
  it('parses standard domains accurately', () => {
    const info = extractDomainInfo('billing@stripe.com');
    expect(info).not.toBeNull();
    expect(info?.domain).toBe('stripe.com');
    expect(info?.hostname).toBe('stripe.com');
    expect(info?.isPunycode).toBe(false);
    expect(info?.isFreeWebmail).toBe(false);
  });

  it('collapses subdomains across multi-part public suffixes (fixes v4 bug)', () => {
    expect(extractDomainInfo('news@mail.bbc.co.uk')?.domain).toBe('bbc.co.uk');
    expect(extractDomainInfo('alerts@orders.amazon.co.in')?.domain).toBe('amazon.co.in');
    expect(extractDomainInfo('noreply@em.github.com')?.domain).toBe('github.com');
    expect(extractDomainInfo('tax@info.ato.gov.au')?.domain).toBe('ato.gov.au');
  });

  it('detects punycode / IDN homograph domains', () => {
    const info = extractDomainInfo('security@xn--pple-43d.com');
    expect(info?.isPunycode).toBe(true);
    expect(info?.domain).toBe('xn--pple-43d.com');
  });

  it('flags common free webmail providers', () => {
    expect(extractDomainInfo('friend@gmail.com')?.isFreeWebmail).toBe(true);
    expect(extractDomainInfo('user@outlook.com')?.isFreeWebmail).toBe(true);
    expect(extractDomainInfo('team@linear.app')?.isFreeWebmail).toBe(false);
  });

  it('rejects malformed email strings safely', () => {
    expect(extractDomainInfo('')).toBeNull();
    expect(extractDomainInfo('not-an-email')).toBeNull();
    expect(extractDomainInfo('missing-tld@localhost')).toBeNull();
    expect(extractDomainInfo('@example.com')).toBeNull();
  });
});

describe('getMonogramStyle', () => {
  it('produces deterministic letter and palette color per domain', () => {
    const a = getMonogramStyle('stripe.com');
    const b = getMonogramStyle('STRIPE.COM');
    expect(a).toEqual(b);
    expect(a.letter).toBe('S');
    expect(a.background).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('strips leading www. before picking the monogram initial', () => {
    expect(getMonogramStyle('www.notion.so').letter).toBe('N');
  });
});

describe('buildFaviconUrl', () => {
  it('requests 64px crisp favicons with encoded domain', () => {
    expect(buildFaviconUrl('Stripe.com')).toBe(
      'https://www.google.com/s2/favicons?domain=stripe.com&sz=64'
    );
  });
});
