import { readFile } from "node:fs/promises";
import vm from "node:vm";

const listeners = {};
const elements = new Map();
const storage = {};

class FakeClassList {
  constructor() {
    this.values = new Set();
  }

  add(value) {
    this.values.add(value);
  }

  toggle(value, enabled) {
    if (enabled) {
      this.values.add(value);
    } else {
      this.values.delete(value);
    }
  }
}

class FakeElement {
  constructor(name) {
    this.name = name;
    this.children = [];
    this.classList = new FakeClassList();
    this.listeners = {};
    this.textContent = "";
    this.value = "";
    this.removed = false;
    this.scrolled = false;
  }

  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }

  append(...children) {
    this.children.push(...children);
  }

  focus() {
    this.focused = true;
  }

  querySelector(selector) {
    return this.parts?.[selector];
  }

  remove() {
    this.removed = true;
  }

  replaceChildren(...children) {
    this.children = children;
  }

  reset() {
    elements.get("#title").value = "";
    elements.get("#memo").value = "";
    elements.get("#links").value = "";
    elements.get("#reminder-at").value = "";
  }

  scrollIntoView() {
    this.scrolled = true;
  }
}

function createTaskItem() {
  const item = new FakeElement("task");
  item.parts = {
    ".task-title": new FakeElement("task-title"),
    ".priority-badge": new FakeElement("priority-badge"),
    ".status-badge": new FakeElement("status-badge"),
    ".task-time": new FakeElement("task-time"),
    ".task-remaining": new FakeElement("task-remaining"),
    ".task-memo": new FakeElement("task-memo"),
    ".task-links": new FakeElement("task-links"),
    ".done-button": new FakeElement("done-button"),
    ".delete-button": new FakeElement("delete-button"),
    ".status-select": new FakeElement("status-select")
  };
  return item;
}

for (const selector of [
  "#task-form",
  "#title",
  "#memo",
  "#links",
  "#reminder-at",
  "#priority",
  "#status",
  "#form-error",
  "#task-list",
  ".list-section",
  "#summary",
  "#list-count",
  "#current-url-button"
]) {
  elements.set(selector, new FakeElement(selector));
}

elements.set("#task-template", {
  content: {
    firstElementChild: {
      cloneNode: () => createTaskItem()
    }
  }
});
elements.get("#priority").value = "medium";
elements.get("#status").value = "todo";

const context = {
  Date,
  Error,
  Intl,
  URL,
  console: {
    log: console.log,
    warn() {}
  },
  document: {
    addEventListener(type, listener) {
      listeners[type] = listener;
    },
    createDocumentFragment() {
      return new FakeElement("fragment");
    },
    createElement(tagName) {
      return new FakeElement(tagName);
    },
    querySelector(selector) {
      return elements.get(selector);
    }
  },
  window: {
    addEventListener() {},
    clearInterval() {},
    setInterval: () => 1
  },
  chrome: {
    runtime: {
      async sendMessage() {
        throw new Error("background unavailable");
      }
    },
    storage: {
      local: {
        async get(keys) {
          if (Array.isArray(keys)) {
            return Object.fromEntries(
              keys
                .filter((key) => Object.hasOwn(storage, key))
                .map((key) => [key, storage[key]])
            );
          }

          return { ...keys, ...storage };
        },
        async set(values) {
          Object.assign(storage, values);
        }
      }
    },
    tabs: {
      async query() {
        return [];
      }
    }
  },
  crypto: {
    randomUUID() {
      return `task-${(storage["remain.tasks"] || []).length + 1}`;
    }
  }
};
context.globalThis = context;

vm.createContext(context);
vm.runInContext(await readFile("src/reminders.js", "utf8"), context);
vm.runInContext(await readFile("src/popup.js", "utf8"), context);

await listeners.DOMContentLoaded();
assertEqual(elements.get("#task-list").children[0].textContent, "まだタスクはありません");

elements.get("#title").value = "一覧に出るタスク";
await elements.get("#task-form").listeners.submit({
  preventDefault() {}
});

assertEqual(storage["remain.tasks"].length, 1);
assertEqual(storage["remain.tasks"][0].title, "一覧に出るタスク");
assertEqual(storage["remain.tasks"][0].status, "todo");
assertEqual(elements.get("#summary").textContent, "未完了のタスクが1件あります");
assertEqual(elements.get("#list-count").textContent, "1件");
assertEqual(elements.get("#task-list").children.length, 1);
assertEqual(elements.get("#task-list").children[0].parts[".task-title"].textContent, "一覧に出るタスク");
assertEqual(elements.get(".list-section").scrolled, true);
assertEqual(elements.get("#form-error").textContent, "");

elements.get("#title").value = "2件目のタスク";
await elements.get("#task-form").listeners.submit({
  preventDefault() {}
});

assertEqual(storage["remain.tasks"].length, 2);
assertEqual(storage["remain.tasks"].some((task) => task.title === "一覧に出るタスク"), true);
assertEqual(storage["remain.tasks"].some((task) => task.title === "2件目のタスク"), true);
assertEqual(elements.get("#summary").textContent, "未完了のタスクが2件あります");
assertEqual(elements.get("#list-count").textContent, "2件");
assertEqual(elements.get("#task-list").children.length, 2);

console.log("Popup behavior tests passed.");

function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}.`);
  }
}
