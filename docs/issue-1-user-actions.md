# Issue #1 User Actions

Implementation-side MVP work is complete in this repository. The following publishing tasks still require the repository owner or Chrome Web Store publisher to act outside the codebase:

1. Confirm or create the Chrome Web Store publisher account.
2. Host `PRIVACY.md` at a public URL and enter that URL in the Chrome Developer Dashboard.
3. Run `npm run build` and upload `dist/remain-extension.zip` in the Chrome Developer Dashboard.
4. Fill the Store Listing tab using `store-listing.md`.
5. Upload `assets/store-screenshot-1280x800.png` as the store screenshot.
6. Upload `assets/store-promo-440x280.png` as the small promotional image.
7. Complete the Privacy tab declarations:
   - Single purpose: save browser follow-up tasks and remind the user to return to them.
   - Permission justifications for `storage`, `alarms`, `notifications`, `contextMenus`, and `tabs`.
   - Remote code: declare that the extension does not use remote code.
   - Data use: disclose local task data handling consistently with `PRIVACY.md`.
8. Complete account/distribution fields that require publisher decisions, such as target regions, visibility, category, contact details, and support information.
9. Load the extension locally in Chrome and smoke-test popup task creation, current URL auto-add, right-click task creation, due reminder notification, and morning summary before submitting for review.
10. Submit for Chrome Web Store review. Google's review-process page warns that, as of April 2026, submissions may have extended review times.

Current implementation notes:

- Manifest V3 is used.
- Permissions are limited to `storage`, `alarms`, `notifications`, `contextMenus`, and `tabs`.
- There are no host permissions, content scripts, analytics, ads, remote scripts, or third-party SDKs.
- Task data is stored locally in Chrome extension storage.
- Verification command: `npm test`.
- Build command: `npm run build`.
