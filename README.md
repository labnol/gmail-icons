![Gmail Sender Icons](store-assets/screenshot-1-inbox.png)

# Gmail Sender Icons

See who really sent every email before you open it. Gmail Sender Icons adds the sender's logo and domain next to each subject line in your Gmail inbox.

[**Install from the Chrome Web Store**](https://chrome.google.com/webstore/detail/gmail-sender-icons/jniljaamodclkmphgkgkooplflhkadpg)

## What it does

- **Sender logos and domains**: every message shows the company's icon and its real domain, such as `amazon.co.uk`.
- **Spoofing warnings**: lookalike domains and senders pretending to be a known brand get a warning badge.
- **Click to filter**: click a badge to see every email from that domain.
- **VIP and hidden domains**: highlight the senders that matter and hide badges for the noisy ones.
- **Dark mode**: badges match your Gmail theme, with four styles to choose from.

Change any setting from the toolbar button. Gmail updates right away, with no reload.

## Privacy

Everything runs inside your browser. Your emails are never stored or sent anywhere. The only outside request is to Google's favicon service, for each sender domain's icon. Your settings sync through Chrome.

## Development

```bash
npm install
npm test
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select the `dist/` folder.

## Author

Built by [Amit Agarwal](https://www.labnol.org/about) at [Digital Inspiration](https://digitalinspiration.com/). MIT licensed.
