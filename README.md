![Gmail Sender Icons v5.0](store-assets/screenshot-1-inbox.png)

# Gmail Sender Icons v5.0

[**Gmail Sender Icons**](https://chrome.google.com/webstore/detail/gmail-sender-icons/jniljaamodclkmphgkgkooplflhkadpg?hl=en) shows crisp sender favicons, accurate root domains, VIP stars, click-to-filter badges, and lookalike phishing warnings right inside your Gmail inbox.

## What's New in v5.0

- **Zero third-party inbox SDKs** — Completely rewritten in strict TypeScript with native Gmail DOM integration (no InboxSDK, no extra permissions, tiny fast bundle).
- **Accurate root domains** — Uses the full Public Suffix List (`tldts`) so domains like `orders.amazon.co.uk` and `news.bbc.co.uk` collapse cleanly.
- **Smart monogram fallbacks** — Replaces Google's generic grey globe icon with clean, deterministic color-coded letter badges.
- **Lookalike & spoofing warnings** — Flags punycode/IDN homograph domains, display names hiding a mismatched domain, and brand impersonation from free webmail accounts.
- **Click-to-filter** — Click any sender badge to instantly search Gmail for `from:@domain`.
- **VIP stars & hidden domains** — Pin important domains in warm amber and silence noisy senders with one-click suggestions from your open inbox.
- **Live updates, zero reloads** — Every setting change updates Gmail immediately and syncs across Chrome.
- **Automatic dark mode** — Matches Gmail's light or dark theme automatically with accessible contrast.
- **Redesigned popup UI** — Live badge preview, Display/VIP/Hidden tabs with contextual counts, and 4 badge styles (`Subtle`, `Outline`, `Minimal`, `High contrast`).

## Development

```bash
npm install
npm test          # Run Vitest unit tests
npm run build     # Type-check and build dist/ (development)
npm run build:prod # Type-check and build minified dist/ (production)
npm run zip       # Build production + create release/gmail-sender-icons-v5.0.0.zip
npm run icons     # Regenerate crisp 16/32/48/128 PNG icons
```

To load locally in Chrome:
1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `dist/` folder.

## Store Assets

All Chrome Web Store listing copy, permissions justifications, privacy disclosures, and ready-to-upload screenshots are documented in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) and stored in `store-assets/`.

## Author

Gmail Sender Icons is developed by [Amit Agarwal](https://www.labnol.org/about) for [Digital Inspiration](https://digitalinspiration.com/). He is a Google Developer Expert for Google Workspace and Google Cloud Champion.

## License

MIT © Amit Agarwal
