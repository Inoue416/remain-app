# Chrome Web Store Listing Draft

## Name

Remain

## Summary

Save follow-up tasks with notes, links, priorities, and local Chrome reminders.

## Description

Remain keeps "later" work visible from the Chrome toolbar.

Add tasks with a title, Markdown memo, related Slack/GitHub/document links, reminder time, priority, and status. Remain automatically adds the current tab URL when creating a task from the popup, and it can create a follow-up task from the right-click menu on a page, link, or selected text.

The extension shows incomplete tasks in the popup, highlights priority and reminder timing, sends local notifications when reminders are due, and sends a morning summary when active tasks remain.

Remain does not use remote servers, analytics, ads, or third-party tracking.

## Category

Productivity

## Single Purpose

Remain saves user-created follow-up tasks from browser work and reminds the user to return to them.

## Permissions Justification

- `storage`: saves task titles, Markdown memos, related links, reminder times, priorities, statuses, and timestamps locally in Chrome extension storage.
- `alarms`: schedules per-task reminder notifications and the daily morning summary without a persistent background page.
- `notifications`: shows local Chrome notifications for due reminders, context-menu saves, and the morning summary.
- `contextMenus`: adds a right-click action for saving the current page, link, or selected text as a follow-up task.
- `tabs`: reads the active tab URL/title for popup URL auto-add and opens a task's first related link when its notification is clicked.

## Privacy Practices

The extension stores task data locally only. It does not collect or transmit user data.
