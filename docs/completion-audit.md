# Completion Audit

Audit date: 2026-05-16

## Objective

Implement GitHub Issue #1 until its MVP acceptance conditions are satisfied. Research Chrome Web Store publication requirements, verify the extension against them, and write the user-required publishing tasks back to Issue #1.

## Prompt-to-Artifact Checklist

| Requirement | Evidence | Status |
| --- | --- | --- |
| Confirm Issue #1 with `gh` | `gh issue view 1 --json number,title,body,state,labels,comments,url` returned Issue #1 and comments, including the MVP completion criteria. | Verified |
| Popup can add tasks | `src/popup.html` and `src/popup.js` provide a task form and call `Remain.addTask`. `npm test` covers task creation. | Verified |
| Task data is saved | `src/reminders.js` stores normalized tasks in `chrome.storage.local` under `remain.tasks`. `scripts/test-reminders.mjs` covers add, update, delete, sorting, and validation. | Verified |
| Task model includes title, memo, links, reminder, priority, status, created/updated timestamps | `src/reminders.js` `normalizeTask` returns `id`, `title`, `memo`, `links`, `reminderAt`, `priority`, `status`, `createdAt`, and `updatedAt`. Popup fields exist for title, memo, links, reminder, priority, and status. | Verified |
| Related links can include multiple Slack/GitHub/document URLs | `links` accepts multiple http/https URLs. `scripts/test-reminders.mjs` covers GitHub and Slack URLs. Popup renders all links. | Verified |
| Reminder notification is possible | `src/background.js` schedules per-task `chrome.alarms` and creates `chrome.notifications` for due tasks. `scripts/test-background.mjs` covers alarm creation and notification creation. | Verified |
| Right-click add is possible | `manifest.json` includes `contextMenus`; `src/background.js` creates a page/link/selection context menu and adds a task from the clicked context. `scripts/test-background.mjs` covers this flow. | Verified |
| Current URL is auto-added | `manifest.json` includes `tabs`; `src/popup.js` reads the active tab URL and appends it to the links field. Context-menu creation also captures page/link URLs. | Verified |
| Every-morning notification is possible | `src/background.js` creates `remain.dailyMorning` with a 24-hour period and sends a summary notification for active tasks. `scripts/test-background.mjs` covers the daily alarm. | Verified |
| Data remains after Chrome restart | Data is stored in `chrome.storage.local`; `src/background.js` reschedules alarms on `runtime.onStartup`. `scripts/test-background.mjs` covers rescheduling behavior through the runtime message and alarm scheduling logic. | Verified |
| Markdown display is possible | Popup memo rendering supports headings, bullets, bold, inline code, and Markdown links through DOM-safe rendering in `src/popup.js`. | Verified |
| Slack API is not used | No Slack API permissions, host permissions, tokens, or network calls exist. Slack/GitHub are handled as user-provided links only. | Verified |
| Chrome Web Store publication requirements are researched | `docs/chrome-web-store-review.md` records official Chrome sources and applied requirements. | Verified |
| Store package uses MV3 and narrow permissions | `manifest.json` is MV3 and requests only `alarms`, `contextMenus`, `notifications`, `storage`, and `tabs`; `scripts/verify-extension.mjs` enforces this exact set. | Verified |
| No host permissions, content scripts, remote code, analytics, ads, or third-party SDKs | `manifest.json` has no host permissions/content scripts. `scripts/verify-extension.mjs` scans extension files for remote/dynamic code patterns. | Verified |
| Store listing and privacy materials exist | `store-listing.md` and `PRIVACY.md` document purpose, permission justifications, and local-only data handling. | Verified |
| Required store images exist | `assets/store-screenshot-1280x800.png`, `assets/store-promo-440x280.png`, and required icons are generated and dimension-checked by `scripts/verify-extension.mjs`. | Verified |
| User-required publication tasks are written to Issue #1 | `docs/issue-1-user-actions.md` lists owner/publisher tasks. `gh issue comment 1 --body-file docs/issue-1-user-actions.md` succeeded: https://github.com/Inoue416/remain-app/issues/1#issuecomment-4466580904 | Verified |
| Build upload package | `npm run build` created `dist/remain-extension.zip`; `unzip -t dist/remain-extension.zip` reported no errors. | Verified |

## Commands Run

- `gh issue view 1 --json number,title,body,state,labels,comments,url`: passed.
- `npm test`: passed.
- `npm run build`: passed.
- `unzip -t dist/remain-extension.zip`: passed.
- `for f in src/*.js scripts/*.mjs; do node --check "$f"; done`: passed.
- `gh issue comment 1 --body-file docs/issue-1-user-actions.md`: passed.

## Residual Manual Checks

- Chrome Web Store submission itself requires publisher account access and must be done by the owner/publisher.
- A final in-Chrome smoke test is recommended before submitting because notification permission prompts and store review forms are browser/account mediated.
