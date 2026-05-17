# Remain

Remain is a Chrome Manifest V3 extension for saving follow-up tasks with notes, links, priorities, statuses, and local reminders.

## Features

- Add tasks with a title, Markdown memo, related links, reminder time, priority, and status.
- Automatically add the current tab URL from the popup.
- Add the current page, link, or selected text from the right-click menu.
- See active and overdue tasks in the toolbar popup.
- Receive local Chrome notifications when reminders are due and every morning while active tasks remain.
- Store data only in local Chrome extension storage.
- Use no host permissions, remote code, analytics, ads, or third-party tracking.

## Development

Run the verification checks. This regenerates icons and store images, runs reminder and background behavior tests, and verifies the manifest and publication files:

```sh
npm test
```

Build a Chrome Web Store upload zip:

```sh
npm run build
```

The package is written to `dist/remain-extension.zip`.

## Load Locally

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose "Load unpacked".
4. Select this repository directory.

## Publication Notes

Chrome Web Store policy research and the publication checklist are in `docs/chrome-web-store-review.md`.

Publication assets:

- Upload package: `dist/remain-extension.zip`
- Store listing draft: `store-listing.md`
- Privacy policy text: `PRIVACY.md`
- Store screenshot: `assets/store-screenshot-1280x800.png`
- Small promotional image: `assets/store-promo-440x280.png`

User-side publishing actions for Issue #1 are summarized in `docs/issue-1-user-actions.md`. The completion audit is in `docs/completion-audit.md`.
