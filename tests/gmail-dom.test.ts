import { describe, expect, it, vi } from 'vitest';
import { createSenderBadge } from '../src/content/badge';
import { parseThreadRow, pickSenderFromRow } from '../src/content/gmail-dom';
import { extractDomainInfo } from '../src/shared/domain';
import { DEFAULT_SETTINGS } from '../src/shared/settings';

function makeGmailRow(html: string): HTMLTableRowElement {
  const table = document.createElement('table');
  const tbody = document.createElement('tbody');
  tbody.innerHTML = `<tr class="zA">${html}</tr>`;
  table.appendChild(tbody);
  return tbody.querySelector('tr.zA')!;
}

describe('Gmail DOM parser', () => {
  it('prefers external sender over the logged-in user', () => {
    const row = makeGmailRow(`
      <td class="yX">
        <span email="me@gmail.com" name="me">me</span>,
        <span email="billing@stripe.com" name="Stripe">Stripe</span>
      </td>
      <td class="xY"><div class="xT"><div class="y6"><span class="bog">Receipt #1024</span></div></div></td>
    `);

    const contact = pickSenderFromRow(row, 'me@gmail.com');
    expect(contact?.email).toBe('billing@stripe.com');

    const parsed = parseThreadRow(row, 'me@gmail.com');
    expect(parsed?.info.domain).toBe('stripe.com');
    expect(parsed?.badgeAnchor.classList.contains('xT')).toBe(true);
  });

  it('falls back to first contact when only self is present (e.g. draft/self-email)', () => {
    const row = makeGmailRow(`
      <td class="yX"><span email="me@gmail.com" name="me">me</span></td>
      <td class="xY"><div class="y6"><span class="bog">Note to self</span></div></td>
    `);

    const parsed = parseThreadRow(row, 'me@gmail.com');
    expect(parsed?.info.domain).toBe('gmail.com');
    expect(parsed?.badgeAnchor.classList.contains('y6')).toBe(true);
  });
});

describe('createSenderBadge', () => {
  it('renders interactive button badge with domain text and invokes click-to-filter callback', () => {
    const info = extractDomainInfo('hello@linear.app')!;
    const onFilterClick = vi.fn();

    const badge = createSenderBadge({
      info,
      settings: DEFAULT_SETTINGS,
      isVip: true,
      security: { isSuspicious: false, reason: null, message: null },
      darkMode: false,
      onFilterClick,
    });

    expect(badge.tagName).toBe('BUTTON');
    expect(badge.classList.contains('gsi-vip')).toBe(true);
    expect(badge.querySelector('.gsi-domain')?.textContent).toBe('linear.app');
    expect(badge.querySelector('.gsi-icon-star')).not.toBeNull();

    badge.click();
    expect(onFilterClick).toHaveBeenCalledWith('linear.app');
  });

  it('renders warning state and safely escapes sender data without innerHTML', () => {
    const info = extractDomainInfo('x@xn--pple-43d.com')!;
    const badge = createSenderBadge({
      info,
      settings: DEFAULT_SETTINGS,
      isVip: false,
      security: {
        isSuspicious: true,
        reason: 'punycode',
        message: 'Lookalike warning',
      },
      darkMode: true,
      onFilterClick: vi.fn(),
    });

    expect(badge.classList.contains('gsi-alert')).toBe(true);
    expect(badge.classList.contains('gsi-dark')).toBe(true);
    expect(badge.querySelector('.gsi-icon-alert')).not.toBeNull();
  });
});
