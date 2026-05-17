import { readFile } from "node:fs/promises";
import vm from "node:vm";

const storage = {};
const context = {
  crypto: {
    randomUUID: () => "test-id"
  },
  Date,
  Error,
  Number,
  String,
  Boolean,
  Array,
  Math,
  URL,
  chrome: {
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
    }
  }
};

context.globalThis = context;
vm.createContext(context);
vm.runInContext(await readFile("src/reminders.js", "utf8"), context);

const { Remain } = context;
const now = Date.UTC(2026, 4, 16, 0, 0, 0);
const reminderAt = new Date(now + 90 * 60000).toISOString();
let tasks;

assertEqual(Remain.formatRemaining(reminderAt, now), "あと1時間 30分");
assertEqual(Remain.formatRemaining(new Date(now - 3 * 60000).toISOString(), now), "3分超過");
assertEqual(Remain.formatRemaining(undefined, now), "リマインドなし");

await Remain.addTask({
  title: "First task",
  links: [],
  priority: "medium",
  status: "todo"
});

await Remain.addTask({
  title: "Second task",
  links: [],
  priority: "low",
  status: "todo"
});

tasks = await Remain.getTasks();
assertEqual(tasks.length, 2);
assertEqual(tasks.some((task) => task.title === "First task"), true);
assertEqual(tasks.some((task) => task.title === "Second task"), true);
storage[Remain.STORAGE_KEY] = [];

await Remain.addTask({
  title: "  Write   review notes ",
  memo: "## Notes\n- **Check** GitHub\n- `ship`",
  links: ["https://github.com/Inoue416/remain-app/issues/1", "https://slack.com/app_redirect"],
  reminderAt,
  priority: "high",
  status: "doing"
});

tasks = await Remain.getTasks();
assertEqual(tasks.length, 1);
assertEqual(tasks[0].title, "Write review notes");
assertEqual(tasks[0].memo.includes("## Notes"), true);
assertEqual(tasks[0].links.length, 2);
assertEqual(tasks[0].priority, "high");
assertEqual(tasks[0].status, "doing");
assertEqual(tasks[0].reminderAt, reminderAt);

await Remain.updateTask("test-id", { status: "done" });
tasks = await Remain.getTasks();
assertEqual(tasks[0].status, "done");
assertEqual(Remain.getActiveTasks(tasks).length, 0);

await Remain.deleteTask("test-id");
tasks = await Remain.getTasks();
assertEqual(tasks.length, 0);

await assertRejects(
  () => Remain.addTask({ title: " ", reminderAt }),
  "タイトルを入力してください。"
);

await assertRejects(
  () => Remain.addTask({ title: "Bad link", links: ["ftp://example.com"] }),
  "リンクはhttpまたはhttpsのURLを入力してください。"
);

await assertRejects(
  () => Remain.addTask({ title: "Bad date", reminderAt: "not-a-date" }),
  "リマインド日時が正しくありません。"
);

delete storage[Remain.STORAGE_KEY];
storage[Remain.LEGACY_STORAGE_KEY] = [{
  id: "legacy",
  title: "Legacy reminder",
  dueAt: now + 60000,
  createdAt: now,
  completed: false
}];

tasks = await Remain.getTasks();
assertEqual(tasks.length, 1);
assertEqual(tasks[0].id, "legacy");
assertEqual(tasks[0].status, "todo");
assertEqual(tasks[0].reminderAt, new Date(now + 60000).toISOString());

console.log("Task behavior tests passed.");

function assertEqual(actual, expected) {
  if (actual !== expected) {
    throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}.`);
  }
}

async function assertRejects(action, message) {
  try {
    await action();
  } catch (error) {
    assertEqual(error.message, message);
    return;
  }

  throw new Error(`Expected rejection: ${message}`);
}
