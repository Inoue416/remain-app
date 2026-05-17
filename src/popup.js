const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#title");
const memoInput = document.querySelector("#memo");
const linksInput = document.querySelector("#links");
const reminderAtInput = document.querySelector("#reminder-at");
const priorityInput = document.querySelector("#priority");
const statusInput = document.querySelector("#status");
const errorElement = document.querySelector("#form-error");
const listElement = document.querySelector("#task-list");
const listSection = document.querySelector(".list-section");
const template = document.querySelector("#task-template");
const summaryElement = document.querySelector("#summary");
const listCountElement = document.querySelector("#list-count");
const currentUrlButton = document.querySelector("#current-url-button");

let refreshTimer;
let currentTabUrl = "";

document.addEventListener("DOMContentLoaded", async () => {
  reminderAtInput.min = toDateTimeLocalValue(Date.now() + 60000);
  currentTabUrl = await getCurrentTabUrl();
  if (currentTabUrl) {
    appendLink(currentTabUrl);
  }
  await render();
  refreshTimer = window.setInterval(render, 30000);
});

window.addEventListener("unload", () => {
  window.clearInterval(refreshTimer);
});

currentUrlButton.addEventListener("click", async () => {
  currentTabUrl = currentTabUrl || await getCurrentTabUrl();
  if (currentTabUrl) {
    appendLink(currentTabUrl);
    linksInput.focus();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorElement.textContent = "";

  try {
    const reminderAt = reminderAtInput.value
      ? new Date(reminderAtInput.value).toISOString()
      : undefined;

    if (reminderAt && Date.parse(reminderAt) <= Date.now()) {
      throw new Error("未来の日時を選んでください。");
    }

    await Remain.addTask({
      title: titleInput.value,
      memo: memoInput.value,
      links: parseLinks(linksInput.value),
      reminderAt,
      priority: priorityInput.value,
      status: statusInput.value
    });
    form.reset();
    priorityInput.value = "medium";
    statusInput.value = "todo";
    reminderAtInput.min = toDateTimeLocalValue(Date.now() + 60000);
    if (currentTabUrl) {
      appendLink(currentTabUrl);
    }
    titleInput.focus();
    await render();
    await safelyRequestSchedule();
    listSection.scrollIntoView({ block: "start" });
  } catch (error) {
    errorElement.textContent = error.message;
  }
});

async function render() {
  const tasks = await Remain.getTasks();
  const now = Date.now();
  const activeTasks = Remain.getActiveTasks(tasks);

  summaryElement.textContent = activeTasks.length === 0
    ? "未完了のタスクはありません"
    : `未完了のタスクが${activeTasks.length}件あります`;
  listCountElement.textContent = `${activeTasks.length}件`;

  listElement.replaceChildren();

  if (activeTasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "まだタスクはありません";
    listElement.append(empty);
    return;
  }

  for (const task of activeTasks) {
    const item = template.content.firstElementChild.cloneNode(true);
    const remainingText = Remain.formatRemaining(task.reminderAt, now);
    const timeElement = item.querySelector(".task-time");
    const remainingElement = item.querySelector(".task-remaining");
    const memoElement = item.querySelector(".task-memo");
    const linksElement = item.querySelector(".task-links");
    const doneButton = item.querySelector(".done-button");
    const deleteButton = item.querySelector(".delete-button");
    const statusSelect = item.querySelector(".status-select");

    item.classList.add(`priority-${task.priority}`);
    item.querySelector(".task-title").textContent = task.title;
    item.querySelector(".priority-badge").textContent = priorityLabel(task.priority);
    item.querySelector(".status-badge").textContent = statusLabel(task.status);

    if (task.reminderAt) {
      const reminderTime = Date.parse(task.reminderAt);
      timeElement.dateTime = task.reminderAt;
      timeElement.textContent = new Intl.DateTimeFormat("ja-JP", {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(reminderTime);
      remainingElement.textContent = remainingText;
      remainingElement.classList.toggle("overdue", reminderTime < now);
    } else {
      timeElement.remove();
      remainingElement.textContent = "リマインドなし";
    }

    if (task.memo.trim()) {
      memoElement.replaceChildren(renderMarkdown(task.memo));
    } else {
      memoElement.remove();
    }

    if (task.links.length > 0) {
      for (const link of task.links) {
        const linkItem = document.createElement("li");
        const anchor = document.createElement("a");
        anchor.href = link;
        anchor.textContent = link;
        anchor.target = "_blank";
        anchor.rel = "noreferrer";
        linkItem.append(anchor);
        linksElement.append(linkItem);
      }
    } else {
      linksElement.remove();
    }

    statusSelect.value = task.status;
    statusSelect.addEventListener("change", async () => {
      await Remain.updateTask(task.id, { status: statusSelect.value });
      await render();
      await safelyRequestSchedule();
    });

    doneButton.addEventListener("click", async () => {
      await Remain.updateTask(task.id, { status: "done" });
      await render();
      await safelyRequestSchedule();
    });

    deleteButton.addEventListener("click", async () => {
      await Remain.deleteTask(task.id);
      await render();
      await safelyRequestSchedule();
    });

    listElement.append(item);
  }
}

function parseLinks(value) {
  return value
    .split(/\n|,/)
    .map((link) => link.trim())
    .filter(Boolean);
}

function appendLink(link) {
  const links = parseLinks(linksInput.value);
  if (!links.includes(link)) {
    links.push(link);
    linksInput.value = links.join("\n");
  }
}

async function getCurrentTabUrl() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab?.url && Remain.isSupportedUrl(tab.url) ? tab.url : "";
  } catch {
    return "";
  }
}

function statusLabel(status) {
  return {
    todo: "未着手",
    doing: "進行中",
    done: "完了"
  }[status] || "未着手";
}

function priorityLabel(priority) {
  return {
    high: "優先度：高",
    medium: "優先度：中",
    low: "優先度：低"
  }[priority] || "優先度：中";
}

function renderMarkdown(markdown) {
  const root = document.createDocumentFragment();
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  let list;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      list = undefined;
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (heading) {
      list = undefined;
      const level = String(Math.min(heading[1].length + 2, 5));
      const element = document.createElement(`h${level}`);
      appendInlineMarkdown(element, heading[2]);
      root.append(element);
      continue;
    }

    const bullet = /^[-*]\s+(.+)$/.exec(trimmed);
    if (bullet) {
      if (!list) {
        list = document.createElement("ul");
        root.append(list);
      }
      const item = document.createElement("li");
      appendInlineMarkdown(item, bullet[1]);
      list.append(item);
      continue;
    }

    list = undefined;
    const paragraph = document.createElement("p");
    appendInlineMarkdown(paragraph, trimmed);
    root.append(paragraph);
  }

  return root;
}

function appendInlineMarkdown(parent, text) {
  const pattern = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\))/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    parent.append(document.createTextNode(text.slice(lastIndex, match.index)));
    if (match[2]) {
      const strong = document.createElement("strong");
      strong.textContent = match[2];
      parent.append(strong);
    } else if (match[3]) {
      const code = document.createElement("code");
      code.textContent = match[3];
      parent.append(code);
    } else if (match[4] && Remain.isSupportedUrl(match[5])) {
      const anchor = document.createElement("a");
      anchor.href = match[5];
      anchor.textContent = match[4];
      anchor.target = "_blank";
      anchor.rel = "noreferrer";
      parent.append(anchor);
    }
    lastIndex = pattern.lastIndex;
  }

  parent.append(document.createTextNode(text.slice(lastIndex)));
}

function toDateTimeLocalValue(timestamp) {
  const date = new Date(timestamp);
  date.setSeconds(0, 0);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function requestSchedule() {
  return chrome.runtime.sendMessage({ type: "remain.reschedule" });
}

async function safelyRequestSchedule() {
  try {
    const response = await requestSchedule();
    if (response?.ok === false) {
      console.warn(response.error || "リマインドの更新に失敗しました。");
    }
  } catch (error) {
    console.warn(error.message || "リマインドの更新に失敗しました。");
  }
}
