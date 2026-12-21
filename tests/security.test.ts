import { describe, expect, it } from 'vitest';
import { extractDomainInfo } from '../src/shared/domain';
import { detectSpoofing } from '../src/shared/security';

function check(name: string, email: string) {
  const info = extractDomainInfo(email);
  if (!info) throw new Error(`Invalid test email: ${email}`);
  return detectSpoofing(name, info);
}

describe('detectSpoofing', () => {
  it('flags punycode domains immediately', () => {
    const res = check('Apple Support', 'help@xn--pple-43d.com');
    expect(res.isSuspicious).toBe(true);
    expect(res.reason).toBe('punycode');
  });

  it('flags display names containing a mismatched domain', () => {
    const res = check('billing@paypal.com', 'scam@evil-mailer.net');
    expect(res.isSuspicious).toBe(true);
    expect(res.reason).toBe('display-name-mismatch');
  });

  it('allows legitimate display names matching the sender domain', () => {
    expect(check('billing@paypal.com', 'service@mail.paypal.com').isSuspicious).toBe(false);
    expect(check('GitHub', 'notifications@github.com').isSuspicious).toBe(false);
  });

  it('flags brand impersonation from free webmail or security-themed impostor domains', () => {
    const res1 = check('PayPal Security', 'verify@gmail.com');
    expect(res1.isSuspicious).toBe(true);
    expect(res1.reason).toBe('brand-impersonation');

    const res2 = check('Netflix Billing Team', 'notices@streaming-update.xyz');
    expect(res2.isSuspicious).toBe(true);
    expect(res2.reason).toBe('brand-impersonation');
  });

  it('allows legitimate multi-part public suffix domains in display names (regression: amazon.co.uk)', () => {
    expect(check('amazon.co.uk', 'auto-confirm@amazon.co.uk').isSuspicious).toBe(false);
    expect(check('orders@amazon.co.uk', 'ship-confirm@orders.amazon.co.uk').isSuspicious).toBe(false);
    expect(check('news@bbc.co.uk', 'updates@mail.bbc.co.uk').isSuspicious).toBe(false);
  });

  it('flags spoofed multi-part public suffix domains when sender differs', () => {
    const res = check('support@amazon.co.uk', 'phish@evil.com');
    expect(res.isSuspicious).toBe(true);
    expect(res.reason).toBe('display-name-mismatch');
    expect(res.message).toContain('amazon.co.uk');
  });

  it('does not false-positive on legitimate brand domains or casual mentions', () => {
    expect(check('Amazon Security', 'auto-confirm@amazon.co.uk').isSuspicious).toBe(false);
    expect(check('Microsoft Account Team', 'account-security-noreply@accountprotection.microsoft.com').isSuspicious).toBe(false);
    expect(check('Apple Podcast Club', 'host@podcastclub.org').isSuspicious).toBe(false);
  });
});
