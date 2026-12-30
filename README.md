![Gmail Sender Icons](store-assets/screenshot-1-inbox.png)

# Gmail Sender Icons

See who really sent every email before you open it. Gmail Sender Icons adds the sender's logo and domain next to each subject line in your Gmail inbox.

[**Install from the Chrome Web Store**](https://chrome.google.com/webstore/detail/gmail-sender-icons/jniljaamodclkmphgkgkooplflhkadpg)

A Firefox build is available from source with `npm run build:firefox`; see [Firefox](#firefox).

## What it does

- **Sender logos and domains**: every message shows the company's icon and its real domain, such as `amazon.co.uk`.
- **Spoofing warnings**: lookalike domains and senders pretending to be a known brand get a warning badge.
- **Click to filter**: click a badge to see every email from that domain.
- **VIP and hidden domains**: highlight the senders that matter and hide badges for the noisy ones.
- **Dark mode**: badges match your Gmail theme, with four styles to choose from.

Change any setting from the toolbar button. Gmail updates right away, with no reload.

## Privacy

Everything runs inside your browser. Your emails are never stored or sent anywhere. The only outside request is to Google's favicon service, for each sender domain's icon. Your settings sync through your browser's extension storage.

## Development

```bash
npm install
npm test
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select the `dist/` folder.

### Firefox

```bash
npm install
npm run build:firefox
```

Then open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `dist-firefox/manifest.json`. To package the Firefox build for signing or submission, run `npm run zip:firefox` (creates `release/gmail-sender-icons-firefox-v<version>.zip`).

The Firefox manifest uses a background event page (`background.scripts`) and a stable Gecko add-on ID; the popup and content script share the same promise-based `browser`/`chrome` API helper as the Chrome build.

## Author

Built by [Amit Agarwal](https://www.labnol.org/about) at [Digital Inspiration](https://digitalinspiration.com/). MIT licensed.
