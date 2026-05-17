import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const manifest = JSON.parse(await readFile(join(root, "manifest.json"), "utf8"));
const failures = [];

function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

check(manifest.manifest_version === 3, "manifest_version must be 3.");
check(typeof manifest.name === "string" && manifest.name.length > 0, "name is required.");
check(manifest.name.length <= 75, "name must be 75 characters or fewer.");
check(typeof manifest.version === "string" && /^\d+\.\d+\.\d+$/.test(manifest.version), "version must be x.y.z.");
check(typeof manifest.description === "string" && manifest.description.length > 0, "description is required.");
check(manifest.description.length <= 132, "description must be 132 characters or fewer.");
check(!manifest.host_permissions, "host_permissions are not needed for this extension.");
check(!manifest.content_scripts, "content scripts are not needed for this extension.");

const expectedPermissions = ["alarms", "contextMenus", "notifications", "storage", "tabs"];
check(
  JSON.stringify((manifest.permissions || []).slice().sort()) === JSON.stringify(expectedPermissions),
  "permissions must stay limited to alarms, contextMenus, notifications, storage, and tabs."
);

for (const size of ["16", "32", "48", "128"]) {
  const iconPath = manifest.icons?.[size];
  check(iconPath && existsSync(join(root, iconPath)), `icon ${size} is missing.`);
  check(manifest.action?.default_icon?.[size] === iconPath, `action icon ${size} must match top-level icon.`);
}

for (const path of [
  manifest.action?.default_popup,
  manifest.background?.service_worker,
  "src/reminders.js",
  "src/popup.css",
  "PRIVACY.md",
  "store-listing.md",
  "docs/chrome-web-store-review.md",
  "docs/issue-1-user-actions.md",
  "docs/completion-audit.md",
  "assets/store-screenshot-1280x800.png",
  "assets/store-promo-440x280.png"
]) {
  check(path && existsSync(join(root, path)), `${path} is missing.`);
}

const screenshot = await readFile(join(root, "assets/store-screenshot-1280x800.png"));
check(screenshot.readUInt32BE(16) === 1280, "store screenshot width must be 1280px.");
check(screenshot.readUInt32BE(20) === 800, "store screenshot height must be 800px.");

const promo = await readFile(join(root, "assets/store-promo-440x280.png"));
check(promo.readUInt32BE(16) === 440, "small promotional image width must be 440px.");
check(promo.readUInt32BE(20) === 280, "small promotional image height must be 280px.");

const filesToScan = [
  "manifest.json",
  "src/background.js",
  "src/popup.html",
  "src/popup.js",
  "src/reminders.js"
];

const remoteCodePattern = /https?:\/\/|eval\s*\(|new Function\s*\(|<script[^>]+src=["']https?:/i;
for (const path of filesToScan) {
  const content = await readFile(join(root, path), "utf8");
  check(!remoteCodePattern.test(content), `${path} appears to include remote or dynamic code.`);
}

const popupHtml = await readFile(join(root, "src/popup.html"), "utf8");
for (const requiredField of [
  'id="title"',
  'id="memo"',
  'id="links"',
  'id="reminder-at"',
  'id="priority"',
  'id="status"'
]) {
  check(popupHtml.includes(requiredField), `popup is missing ${requiredField}.`);
}

const background = await readFile(join(root, "src/background.js"), "utf8");
check(background.includes("chrome.contextMenus.onClicked"), "right-click task creation must be implemented.");
check(background.includes("remain.dailyMorning"), "daily morning alarm must be implemented.");

if (failures.length > 0) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exit(1);
}

console.log("Extension verification passed.");
