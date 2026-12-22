# Chrome Web Store Listing — Gmail Sender Icons

> Last Updated: 2026-12-22

## Store Listing

**Extension Name** [REQUIRED]
Gmail Sender Icons

**Short Description** [REQUIRED]
See crisp sender favicons, clickable domain badges, VIP highlights, and lookalike spoofing warnings right in your Gmail inbox.
<!-- 124 / 132 characters -->

**Detailed Description** [REQUIRED]
Know who really sent every email before you open it. Gmail Sender Icons places a clean company icon and root domain badge right next to each message subject in Gmail, helping you scan your inbox faster and spot suspicious senders at a glance.

FEATURES
• Crisp Sender Favicons — Displays high-resolution company logos alongside the true root domain (correctly collapsing subdomains like mail.amazon.co.uk to amazon.co.uk)
• Smart Monogram Fallbacks — Automatically replaces missing or generic globe icons with clean, color-coded letter badges
• Lookalike & Spoofing Warnings — Flags internationalized lookalike domains, display names hiding a different email domain, and brand impersonation from free webmail accounts
• Click to Filter — Click any sender badge to immediately view all emails from that domain in Gmail without typing search operators
• VIP Highlights — Star important domains so they stand out in warm amber across your inbox
• Hidden Domain List — Silence badges for noisy or frequent domains you do not want labeled
• Quick Inbox Suggestions — Add VIP or hidden domains with one click from senders currently visible in your inbox
• Live Customization — Toggle icons, text, free webmail visibility, and 4 badge styles (Subtle, Outline, Minimal, High contrast) with instant updates and no page reload required
• Automatic Light & Dark Mode — Badges, VIP stars, and warnings adapt seamlessly to your Gmail theme

HOW TO USE
1. Install Gmail Sender Icons and open Gmail (mail.google.com).
2. Sender badges appear automatically beside your message subjects.
3. Click any badge to filter all messages from that domain.
4. Click the Gmail Sender Icons button in your browser toolbar to customize display options, VIP domains, and hidden domains.

PRIVACY
All email scanning, domain matching, and spoofing checks happen strictly inside your browser. Your email contents, subjects, and messages are never read, stored, or transmitted off your device. The extension requests only the domain favicon image for each visible sender domain and syncs only your personal display preferences across your Chrome browsers.

PERMISSIONS
• Storage — Saves your display preferences, VIP domains, and hidden domains, and syncs them across your signed-in Chrome browsers.
• Access to mail.google.com — Required to display sender badges inside your Gmail inbox, let you filter by clicking a badge, and suggest senders from your open inbox in the settings popup.

SUPPORT
Developed by Digital Inspiration (https://digitalinspiration.com/).
For questions, feedback, or bug reports, email amit@labnol.org or visit https://github.com/labnol/gmail-icons.

Version 5.1.0 — Added a monochrome High contrast badge style with WCAG AA monogram and VIP star contrast improvements, dark-mode favicon visibility backing, icon-only VIP sizing, and reliable pointer cursors over Gmail rows.

Version 5.0.0 — Complete rewrite with live updates without reloading, accurate root-domain detection for international domains, click-to-filter badges, VIP highlights, hidden domains, lookalike phishing warnings, smart monogram fallbacks, automatic dark mode, and a redesigned settings popup.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Displays the sender's domain icon and label next to email subjects in Gmail to help users identify, filter, and verify senders quickly.

**Primary Language** [REQUIRED]
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `public/icons/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-1-inbox.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-2-spoofing-alerts.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-3-click-to-filter.png` |
| Screenshot 4 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-4-settings-popup.png` |
| Screenshot 5 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `store-assets/screenshot-5-dark-mode.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG | ✅ Ready | `store-assets/promo-tile-small-440x280.png` |
| Marquee Promo Tile | 1400×560 PNG | ✅ Ready | `store-assets/promo-tile-marquee-1400x560.png` |

### Screenshot Notes
1. **Inbox overview (`screenshot-1-inbox.png`)** — Shows sender badges, crisp monograms, a VIP star (`acme.co.uk`), multi-part domain collapsing (`amazon.co.uk`), and a spoofing warning right in Gmail.
2. **Phishing protection (`screenshot-2-spoofing-alerts.png`)** — Highlights punycode lookalikes, mismatched display names, and brand impersonation alerts.
3. **Click-to-filter (`screenshot-3-click-to-filter.png`)** — Demonstrates clicking a badge (`stripe.com`) to trigger an instant `from:@stripe.com` Gmail search.
4. **Live settings popup (`screenshot-4-settings-popup.png`)** — Showcases the redesigned v5 popup with live badge preview, Display/VIP/Hidden tabs, and badge style picker.
5. **Dark mode (`screenshot-5-dark-mode.png`)** — Shows automatic theme detection and accessible contrast in Gmail dark mode.

---

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Stores user display preferences (icon/text toggles, badge style, VIP domains, and hidden domains) in synced storage so settings apply across devices without reloading. |
| `https://mail.google.com/*` | host_permissions | Needed solely on Gmail to read visible thread row sender addresses locally, insert sender domain badges beside email subjects, trigger domain search filters on click, and populate current-inbox domain suggestions in the popup. |

---

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** Yes — minimal off-device requests occur strictly for core functionality (disclosed below for complete transparency with Chrome Web Store review).

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | — | No |
| Health info | No | No | — | No |
| Financial info | No | No | — | No |
| Authentication info | No | No | — | No |
| Personal communications | No | No | Email subjects, bodies, and contacts are never stored or transmitted | No |
| Location | No | No | — | No |
| Web history | No | No | — | No |
| User activity | No | No | — | No |
| Website content | No | Domain hostname only (favicon lookup) | Browser requests the sender domain's icon from `https://www.google.com/s2/favicons?domain=<domain>&sz=64` to render its favicon; full email addresses and message contents are never sent. User settings (including VIP/hidden domain lists) sync via Chrome's built-in synced storage. | Google (only via favicon image URL and Chrome Sync) |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

---

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
Host the policy below at a stable public URL (e.g., `https://digitalinspiration.com/privacy/gmail-sender-icons` or GitHub Pages) before submitting.

### Draft Privacy Policy Text

```
Privacy Policy for Gmail Sender Icons

Last updated: December 21, 2026

Gmail Sender Icons is developed by Digital Inspiration (Amit Agarwal).

What Data the Extension Accesses
When you open Gmail (mail.google.com), Gmail Sender Icons reads the sender's display name and email domain from visible inbox rows strictly inside your browser to display a domain icon, domain label, VIP star, or lookalike warning next to each subject line. Message bodies, attachments, passwords, and browsing history are never accessed.

How Data Is Stored
Your display preferences, VIP domains, and hidden domains are saved using Chrome's built-in synced storage so they follow you across your signed-in Chrome browsers. No email data or usage counters are stored or transmitted.

Third-Party Services
To display company logos beside email subjects, your browser requests each sender's public favicon from Google's favicon service (https://www.google.com/s2/favicons) using only the root domain name (for example, "stripe.com"). Your full email address, sender name, subject line, and message content are never included in these requests. Gmail Sender Icons uses no analytics, advertising networks, cookies, or tracking scripts.

Data Sharing
We do not sell, rent, or share any user data with third parties.

Data Retention and Deletion
You can clear or modify your VIP and hidden domain lists at any time in the extension popup, or remove all stored data by uninstalling the extension.

Contact
If you have any questions about this privacy policy, email amit@labnol.org.
```

---

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name**: Digital Inspiration (Amit Agarwal)
**Contact Email**: amit@labnol.org
**Support URL**: https://github.com/labnol/gmail-icons
**Homepage URL**: https://digitalinspiration.com/

---

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 5.1.0 | 2026-12-22 | Added monochrome High contrast badge style (light & dark), WCAG AA contrast improvements for monogram colors and VIP stars, dark-mode favicon backing, icon-only VIP sizing, focus ring refinements, and reliable pointer cursor handling. | Draft |
| 5.0.0 | 2026-12-21 | Complete rewrite removing InboxSDK, Webpack, and unused permissions; added live updates without reload, Public Suffix List root-domain parsing, smart monogram fallbacks, lookalike/spoofing alerts, click-to-filter badges, VIP stars, hidden domains, dark mode, redesigned popup UI, and crisp multi-size PNG icons. | Published |
| 4.0 | — | Legacy InboxSDK v2 release with basic icon/text toggles and reload-required settings. | Published |

---

## Review Notes

### Packaging
- Upload package: `release/gmail-sender-icons-v5.1.0.zip` (generated via `npm run zip`).
- Excludes `.git/`, `node_modules/`, `src/`, `tests/`, `scripts/`, `store-assets/`, `*.map`, `CHROMEWEBSTORE.md`, and `README.md`.
- Note on legacy v4 migration: Users upgrading from v4 (`icons`, `text` keys in synced storage) are automatically migrated to v5 settings on update.

### Known Issues / Limitations
- Lookalike warnings are heuristic client-side signals (punycode, display-name domain mismatch, brand impersonation cues) and do not replace full email authentication (DMARC/SPF/DKIM) checks inside Gmail.
- Favicon fetching uses `https://www.google.com/s2/favicons?domain=<domain>&sz=64`; domains without an indexed favicon fall back to deterministic colored monogram badges.
