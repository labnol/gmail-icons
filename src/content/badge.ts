import { buildFaviconUrl, getMonogramStyle, type DomainInfo } from '../shared/domain';
import type { ExtensionSettings } from '../shared/settings';
import type { SecurityCheckResult } from '../shared/security';

export const BADGE_CLASS = 'gsi-badge';
export const BADGE_ATTR = 'data-gsi-domain';

const SVG_NS = 'http://www.w3.org/2000/svg';
const STAR_PATH =
  'M8 1.3l2.06 4.18 4.61.67-3.34 3.25.79 4.59L8 11.82l-4.12 2.17.79-4.59L1.33 6.15l4.61-.67L8 1.3z';
const WARNING_PATH =
  'M8 1.5L1.2 13.5h13.6L8 1.5zm.75 9.75h-1.5v-1.5h1.5v1.5zm0-2.75h-1.5V5.5h1.5v3z';

function createBadgeSvg(size: string, modifierClass: string, pathData: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('gsi-icon-svg', modifierClass);

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', pathData);
  path.setAttribute('fill', 'currentColor');
  svg.appendChild(path);
  return svg;
}

function createMonogramEl(domain: string): HTMLSpanElement {
  const { letter, background } = getMonogramStyle(domain);
  const el = document.createElement('span');
  el.className = 'gsi-monogram';
  el.style.backgroundColor = background;
  el.textContent = letter;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** Domains whose Google S2 favicon failed or returned the 16px generic grey globe. */
const missingFaviconCache = new Set<string>();

export interface BadgeOptions {
  info: DomainInfo;
  settings: ExtensionSettings;
  isVip: boolean;
  security: SecurityCheckResult;
  darkMode: boolean;
  onFilterClick: (domain: string) => void;
}

export function createSenderBadge(options: BadgeOptions): HTMLElement {
  const { info, settings, isVip, security, darkMode, onFilterClick } = options;
  const el = document.createElement('button');
  el.type = 'button';

  el.className = [
    BADGE_CLASS,
    `gsi-style-${settings.pillStyle}`,
    isVip ? 'gsi-vip' : '',
    security.isSuspicious ? 'gsi-alert' : '',
    darkMode ? 'gsi-dark' : 'gsi-light',
    !settings.showDomainText ? 'gsi-icon-only' : '',
    'gsi-clickable',
  ]
    .filter(Boolean)
    .join(' ');

  el.setAttribute(BADGE_ATTR, info.domain);

  const tooltipLines = [`From: ${info.email}`];
  if (isVip) tooltipLines.push('VIP sender');
  if (security.isSuspicious && security.message) {
    tooltipLines.push(security.message);
  }
  tooltipLines.push(`Click to filter all mail from @${info.domain}`);
  el.title = tooltipLines.join('\n');
  el.setAttribute(
    'aria-label',
    `Sender domain ${info.domain}${security.isSuspicious ? ' (suspicious sender warning)' : isVip ? ' (VIP sender)' : ''}. Filter emails from this domain.`
  );

  if (security.isSuspicious) {
    el.appendChild(createBadgeSvg('12', 'gsi-icon-alert', WARNING_PATH));
  } else if (settings.showIcons) {
    if (missingFaviconCache.has(info.domain)) {
      el.appendChild(createMonogramEl(info.domain));
    } else {
      const img = document.createElement('img');
      img.className = 'gsi-favicon';
      img.src = buildFaviconUrl(info.domain);
      img.alt = '';
      img.width = 14;
      img.height = 14;
      img.decoding = 'async';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';

      const swapToMonogram = () => {
        missingFaviconCache.add(info.domain);
        if (!img.parentNode) return;
        img.replaceWith(createMonogramEl(info.domain));
      };

      img.addEventListener('error', swapToMonogram, { once: true });
      img.addEventListener(
        'load',
        () => {
          // Google S2 serves a 16x16 generic globe even when sz=64 is requested.
          if (img.naturalWidth > 0 && img.naturalWidth <= 16) {
            swapToMonogram();
          }
        },
        { once: true }
      );
      el.appendChild(img);
    }
  }

  if (settings.showDomainText) {
    const label = document.createElement('span');
    label.className = 'gsi-domain';
    label.textContent = info.domain;
    el.appendChild(label);
  }

  if (isVip && !security.isSuspicious) {
    el.appendChild(createBadgeSvg('11', 'gsi-icon-star', STAR_PATH));
  }

  el.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    onFilterClick(info.domain);
  });
  // Stop Gmail's row mousedown handler from opening the thread before click fires.
  el.addEventListener('mousedown', (event) => {
    event.stopPropagation();
  });

  return el;
}

export function clearBadgeFromRow(row: Element): void {
  row.querySelectorAll(`.${BADGE_CLASS}`).forEach((node) => node.remove());
  row.removeAttribute('data-gsi-signature');
}
