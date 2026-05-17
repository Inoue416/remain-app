importScripts("reminders.js");

const TASK_ALARM_PREFIX = "remain.task.";
const DAILY_ALARM = "remain.dailyMorning";
const CONTEXT_MENU_ID = "remain.addTask";
const MORNING_HOUR = 9;

chrome.runtime.onInstalled.addListener(() => {
  createContextMenu();
  scheduleDailyMorningNotification();
  scheduleAllTaskReminders();
});

chrome.runtime.onStartup.addListener(() => {
  createContextMenu();
  scheduleDailyMorningNotification();
  scheduleAllTaskReminders();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes[Remain.STORAGE_KEY]) {
    scheduleAllTaskReminders();
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "remain.reschedule") {
    return false;
  }

  scheduleAllTaskReminders()
    .then(() => sendResponse({ ok: true }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));

  return true;
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID) {
    return;
  }

  const link = firstSupportedUrl([info.linkUrl, info.pageUrl, tab?.url]);
  const selectedText = String(info.selectionText || "").trim();
  const title = selectedText || tab?.title || link || "あとで確認";
  const memo = selectedText && selectedText !== title ? selectedText : "";

  await Remain.addTask({
    title,
    memo,
    links: link ? [link] : [],
    reminderAt: nextMorningAt().toISOString(),
    priority: "medium",
    status: "todo"
  });
  await scheduleAllTaskReminders();
  await chrome.notifications.create("remain.contextMenu.created", {
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/icon-128.png"),
    title: "Remainに追加しました",
    message: title,
    priority: 0
  });
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === DAILY_ALARM) {
    await notifyMorningSummary();
    return;
  }

  if (!alarm.name.startsWith(TASK_ALARM_PREFIX)) {
    return;
  }

  const taskId = alarm.name.slice(TASK_ALARM_PREFIX.length);
  const tasks = await Remain.getTasks();
  const task = tasks.find((item) => item.id === taskId && item.status !== "done");

  if (!task) {
    return;
  }

  await chrome.notifications.create(`remain.taskNotification.${task.id}`, {
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/icon-128.png"),
    title: "タスクのリマインド",
    message: task.title,
    priority: task.priority === "high" ? 2 : 1
  });
});

chrome.notifications.onClicked.addListener(async (notificationId) => {
  if (!notificationId.startsWith("remain.taskNotification.")) {
    return;
  }

  const taskId = notificationId.replace("remain.taskNotification.", "");
  const tasks = await Remain.getTasks();
  const task = tasks.find((item) => item.id === taskId);
  const url = task && firstSupportedUrl(task.links);

  if (url) {
    await chrome.tabs.create({ url });
  }
});

function createContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: CONTEXT_MENU_ID,
      title: "Remainに追加",
      contexts: ["page", "link", "selection"]
    });
  });
}

async function scheduleAllTaskReminders() {
  const alarms = await chrome.alarms.getAll();
  await Promise.all(
    alarms
      .filter((alarm) => alarm.name.startsWith(TASK_ALARM_PREFIX))
      .map((alarm) => chrome.alarms.clear(alarm.name))
  );

  const tasks = await Remain.getTasks();
  const now = Date.now();
  await Promise.all(
    Remain.getActiveTasks(tasks)
      .filter((task) => task.reminderAt && Date.parse(task.reminderAt) > now)
      .map((task) => {
        return chrome.alarms.create(`${TASK_ALARM_PREFIX}${task.id}`, {
          when: Date.parse(task.reminderAt)
        });
      })
  );
}

function scheduleDailyMorningNotification() {
  chrome.alarms.create(DAILY_ALARM, {
    when: nextMorningAt().getTime(),
    periodInMinutes: 24 * 60
  });
}

function nextMorningAt() {
  const date = new Date();
  date.setHours(MORNING_HOUR, 0, 0, 0);

  if (date.getTime() <= Date.now()) {
    date.setDate(date.getDate() + 1);
  }

  return date;
}

async function notifyMorningSummary() {
  const tasks = await Remain.getTasks();
  const activeTasks = Remain.getActiveTasks(tasks);
  if (activeTasks.length === 0) {
    return;
  }

  const dueTasks = Remain.getDueTasks(tasks, Date.now());
  const message = dueTasks.length > 0
    ? `期限超過が${dueTasks.length}件、未完了が${activeTasks.length}件あります`
    : `未完了のタスクが${activeTasks.length}件あります`;

  await chrome.notifications.create("remain.dailySummary", {
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/icon-128.png"),
    title: "Remain 朝の確認",
    message,
    priority: 1
  });
}

function firstSupportedUrl(values) {
  return (values || []).find((value) => value && Remain.isSupportedUrl(value));
}
