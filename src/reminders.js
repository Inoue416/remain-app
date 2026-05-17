(function (global) {
  const STORAGE_KEY = "remain.tasks";
  const LEGACY_STORAGE_KEY = "remain.reminders";
  const PRIORITIES = ["high", "medium", "low"];
  const STATUSES = ["todo", "doing", "done"];

  function normalizeTask(input) {
    const now = new Date().toISOString();
    const title = String(input.title || "").trim().replace(/\s+/g, " ");
    const memo = String(input.memo || "");
    const links = normalizeLinks(input.links);
    const priority = PRIORITIES.includes(input.priority) ? input.priority : "medium";
    const status = normalizeStatus(input);
    const reminderAt = normalizeOptionalDate(input.reminderAt ?? input.dueAt);
    const createdAt = normalizeRequiredDate(input.createdAt, now);
    const updatedAt = normalizeRequiredDate(input.updatedAt, now);
    const id = String(input.id || crypto.randomUUID());

    if (!title) {
      throw new Error("タイトルを入力してください。");
    }

    return {
      id,
      title,
      memo,
      links,
      reminderAt,
      priority,
      status,
      createdAt,
      updatedAt
    };
  }

  function normalizeStatus(input) {
    if (STATUSES.includes(input.status)) {
      return input.status;
    }

    return input.completed ? "done" : "todo";
  }

  function normalizeLinks(input) {
    const values = Array.isArray(input)
      ? input
      : String(input || "").split(/\n|,/);
    const links = [];

    for (const value of values) {
      const link = String(value || "").trim();
      if (!link || links.includes(link)) {
        continue;
      }

      if (!isSupportedUrl(link)) {
        throw new Error("リンクはhttpまたはhttpsのURLを入力してください。");
      }

      links.push(link);
    }

    return links;
  }

  function isSupportedUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }

  function normalizeOptionalDate(value) {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }

    return normalizeRequiredDate(value);
  }

  function normalizeRequiredDate(value, fallback) {
    const source = value === undefined || value === null || value === "" ? fallback : value;
    const date = typeof source === "number" ? new Date(source) : new Date(String(source));

    if (Number.isNaN(date.getTime())) {
      throw new Error("リマインド日時が正しくありません。");
    }

    return date.toISOString();
  }

  function sortTasks(tasks) {
    const priorityRank = { high: 0, medium: 1, low: 2 };
    const statusRank = { todo: 0, doing: 1, done: 2 };

    return tasks.slice().sort((a, b) => {
      if (statusRank[a.status] !== statusRank[b.status]) {
        return statusRank[a.status] - statusRank[b.status];
      }

      if (priorityRank[a.priority] !== priorityRank[b.priority]) {
        return priorityRank[a.priority] - priorityRank[b.priority];
      }

      const aReminder = a.reminderAt ? Date.parse(a.reminderAt) : Number.POSITIVE_INFINITY;
      const bReminder = b.reminderAt ? Date.parse(b.reminderAt) : Number.POSITIVE_INFINITY;
      if (aReminder !== bReminder) {
        return aReminder - bReminder;
      }

      return Date.parse(a.createdAt) - Date.parse(b.createdAt);
    });
  }

  function formatRemaining(reminderAt, now) {
    if (!reminderAt) {
      return "リマインドなし";
    }

    const reminderTime = typeof reminderAt === "number" ? reminderAt : Date.parse(reminderAt);
    const nowTime = typeof now === "number" ? now : Date.parse(now || new Date().toISOString());
    const remainingMs = reminderTime - nowTime;
    const absoluteMs = Math.abs(remainingMs);
    const minutes = Math.floor(absoluteMs / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    const remainingMinutes = minutes % 60;

    let text;
    if (days > 0) {
      text = `${days}日 ${remainingHours}時間`;
    } else if (hours > 0) {
      text = `${hours}時間 ${remainingMinutes}分`;
    } else if (minutes > 0) {
      text = `${minutes}分`;
    } else {
      text = "1分未満";
    }

    return remainingMs >= 0 ? `あと${text}` : `${text}超過`;
  }

  async function getTasks() {
    const result = await chrome.storage.local.get([STORAGE_KEY, LEGACY_STORAGE_KEY]);
    const tasks = Array.isArray(result[STORAGE_KEY])
      ? result[STORAGE_KEY]
      : result[LEGACY_STORAGE_KEY] || [];

    return sortTasks((Array.isArray(tasks) ? tasks : []).map(normalizeTask));
  }

  async function saveTasks(tasks) {
    const normalized = sortTasks(tasks.map(normalizeTask));
    await chrome.storage.local.set({ [STORAGE_KEY]: normalized });
    return normalized;
  }

  async function addTask(input) {
    const tasks = await getTasks();
    const now = new Date().toISOString();
    const task = normalizeTask({ ...input, createdAt: input.createdAt || now, updatedAt: now });
    await saveTasks([...tasks, task]);
    return task;
  }

  async function updateTask(id, changes) {
    const tasks = await getTasks();
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      throw new Error("タスクが見つかりません。");
    }

    const updated = normalizeTask({
      ...tasks[index],
      ...changes,
      updatedAt: new Date().toISOString()
    });
    tasks.splice(index, 1, updated);
    await saveTasks(tasks);
    return updated;
  }

  async function deleteTask(id) {
    const tasks = await getTasks();
    await saveTasks(tasks.filter((task) => task.id !== id));
  }

  function getActiveTasks(tasks) {
    return tasks.filter((task) => task.status !== "done");
  }

  function getDueTasks(tasks, now) {
    const nowTime = typeof now === "number" ? now : Date.parse(now || new Date().toISOString());
    return getActiveTasks(tasks).filter((task) => {
      return task.reminderAt && Date.parse(task.reminderAt) <= nowTime;
    });
  }

  global.Remain = {
    STORAGE_KEY,
    LEGACY_STORAGE_KEY,
    PRIORITIES,
    STATUSES,
    addTask,
    deleteTask,
    formatRemaining,
    getActiveTasks,
    getDueTasks,
    getTasks,
    isSupportedUrl,
    normalizeTask,
    saveTasks,
    sortTasks,
    updateTask
  };
})(globalThis);
