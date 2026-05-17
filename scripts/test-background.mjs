import { readFileSync } from "node:fs";
import vm from "node:vm";

const listeners = {
  alarms: {},
  contextMenus: {},
  notifications: {},
  runtime: {},
  storage: {}
};
const createdAlarms = [];
const clearedAlarms = [];
const notifications = [];
const openedTabs = [];
let storedTasks = [
  {
    id: "future",
    title: "Future task",
    memo: "Check **later**",
    links: ["https://github.com/Inoue416/remain-app/issues/1"],
    reminderAt: new Date(Date.now() + 60_000).toISOString(),
    priority: "high",
    status: "todo",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "done",
    title: "Done task",
    links: [],
    reminderAt: new Date(Date.now() + 60_000).toISOString(),
    priority: "medium",
    status: "done",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "past",
    title: "Past task",
    links: [],
    reminderAt: new Date(Date.now() - 60_000).toISOString(),
    priority: "low",
    status: "todo",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const context = {
  Date,
  Error,
  Number,
  String,
  Boolean,
  Array,
  Math,
  Promise,
  URL,
  crypto: {
    randomUUID: () => "context-task"
  },
  importScripts(path) {
    vm.runInContext(readFileSync(`src/${path}`, "utf8"), context);
  },
  chrome: {
    runtime: {
      getURL: (path) => `chrome-extension://test/${path}`,
      onInstalled: {
        addListener(listener) {
          listeners.runtime.installed = listener;
        }
      },
      onStartup: {
        addListener(listener) {
          listeners.runtime.startup = listener;
        }
      },
      onMessage: {
        addListener(listener) {
          listeners.runtime.message = listener;
        }
      }
    },
    storage: {
      local: {
        async get(defaults) {
          return {
            ...defaults,
            "remain.tasks": storedTasks
          };
        },
        async set(values) {
          storedTasks = values["remain.tasks"];
        }
      },
      onChanged: {
        addListener(listener) {
          listeners.storage.changed = listener;
        }
      }
    },
    alarms: {
      async getAll() {
        return [
          { name: "remain.task.old" },
          { name: "remain.dailyMorning" },
          { name: "other.alarm" }
        ];
      },
      async clear(name) {
        clearedAlarms.push(name);
      },
      create(name, options) {
        createdAlarms.push({ name, options });
      },
      onAlarm: {
        addListener(listener) {
          listeners.alarms.alarm = listener;
        }
      }
    },
    contextMenus: {
      removeAll(callback) {
        callback();
      },
      create(options) {
        listeners.contextMenus.created = options;
      },
      onClicked: {
        addListener(listener) {
          listeners.contextMenus.clicked = listener;
        }
      }
    },
    notifications: {
      async create(id, options) {
        notifications.push({ id, options });
      },
      onClicked: {
        addListener(listener) {
          listeners.notifications.clicked = listener;
        }
      }
    },
    tabs: {
      async create(options) {
        openedTabs.push(options);
      }
    }
  }
};

context.globalThis = context;
vm.createContext(context);
vm.runInContext(readFileSync("src/background.js", "utf8"), context);

listeners.runtime.installed();
assertEqual(listeners.contextMenus.created.id, "remain.addTask");
assertEqual(listeners.contextMenus.created.contexts.includes("page"), true);
assertEqual(createdAlarms.some((alarm) => alarm.name === "remain.dailyMorning"), true);

await new Promise((resolve, reject) => {
  listeners.runtime.message({ type: "remain.reschedule" }, {}, (response) => {
    try {
      assertEqual(response.ok, true);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
});

assertEqual(clearedAlarms.includes("remain.task.old"), true);
assertEqual(clearedAlarms.includes("remain.dailyMorning"), false);
assertEqual(clearedAlarms.includes("other.alarm"), false);
assertEqual(createdAlarms.some((alarm) => alarm.name === "remain.task.future"), true);
assertEqual(createdAlarms.some((alarm) => alarm.name === "remain.task.done"), false);
assertEqual(createdAlarms.some((alarm) => alarm.name === "remain.task.past"), false);

await listeners.alarms.alarm({ name: "remain.task.future" });
assertEqual(notifications.some((item) => item.id === "remain.taskNotification.future"), true);

await listeners.notifications.clicked("remain.taskNotification.future");
assertEqual(openedTabs[0].url, "https://github.com/Inoue416/remain-app/issues/1");

await listeners.alarms.alarm({ name: "remain.dailyMorning" });
assertEqual(notifications.some((item) => item.id === "remain.dailySummary"), true);

await listeners.contextMenus.clicked(
  {
    menuItemId: "remain.addTask",
    pageUrl: "https://slack.com/archives/C123/p456",
    selectionText: "Follow up on deploy notes"
  },
  { title: "Slack", url: "https://slack.com/archives/C123/p456" }
);

assertEqual(storedTasks.some((task) => task.id === "context-task"), true);
const contextTask = storedTasks.find((task) => task.id === "context-task");
assertEqual(contextTask.links[0], "https://slack.com/archives/C123/p456");
assertEqual(contextTask.priority, "medium");
assertEqual(contextTask.status, "todo");

console.log("Background behavior tests passed.");

function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}.`);
  }
}
