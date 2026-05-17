# Chrome Web Store Review Notes

Research date: 2026-05-16

## Sources Reviewed

- Chrome Web Store Program Policies: https://developer.chrome.com/docs/webstore/program-policies/policies
- Publish in the Chrome Web Store: https://developer.chrome.com/docs/webstore/publish
- Fill out the privacy fields: https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- Supplying Images: https://developer.chrome.com/docs/webstore/images
- Chrome Web Store review process: https://developer.chrome.com/docs/webstore/review-process

## Applied Requirements

- Manifest V3 is used.
- `manifest.json` includes required platform fields: `manifest_version`, `name`, and `version`.
- `manifest.json` includes Chrome Web Store listing fields: `description` and icons.
- The extension has a narrow single purpose: save user-created follow-up tasks from browser work and remind the user to return to them.
- Permissions are limited to the APIs that directly support the single purpose:
  - `storage` for local task persistence.
  - `alarms` for reminder and morning-summary scheduling.
  - `notifications` for local reminder, save-confirmation, and morning-summary notifications.
  - `contextMenus` for user-initiated right-click task creation.
  - `tabs` for active tab URL/title capture and opening task links from notifications.
- The extension has no host permissions and no content scripts, so it does not read page content outside user-initiated tab URL/title capture.
- All code is packaged locally. There are no remote scripts, analytics endpoints, third-party SDKs, or remotely hosted logic.
- The privacy policy explains local task storage, active-tab URL/title use, local notifications, and no transmission/collection.
- Store listing copy avoids keyword stuffing and documents the single purpose and permission justifications.
- Store image assets include the required 128x128 PNG extension icon, a 1280x800 screenshot, and a 440x280 small promotional image.
- Google's review-process page currently warns that, as of April 2026, submissions may have extended review times.

## Publication Checklist

1. Create or use a Chrome Web Store developer account.
2. Run `npm test`.
3. Run `npm run build`.
4. Upload `dist/remain-extension.zip` in the Chrome Developer Dashboard.
5. Fill listing fields using `store-listing.md`.
6. Upload `assets/store-screenshot-1280x800.png` as a Chrome Web Store screenshot.
7. Upload `assets/store-promo-440x280.png` as the small promotional image.
8. Provide a hosted URL for the privacy policy text in `PRIVACY.md`.
9. Complete the Privacy tab declarations for single purpose, permission justifications, remote code, and data use.
10. Complete Distribution and submit for review.
