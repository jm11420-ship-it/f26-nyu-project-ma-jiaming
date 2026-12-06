// localStorage保存这个浏览器的事项，首次使用为空。
// localStorage keeps events in this browser; a first visit starts empty.
const storageKey = "reminders";
const alertMinutes = { Low: [30], Medium: [60, 30], High: [1440, 60, 30] };
let storageMessage = "";
let reminders = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (!Array.isArray(saved) || !saved.every(item => item &&
    typeof item.title === "string" && item.title.trim() &&
    isValidDate(item.date) && isValidTime(item.time) &&
    ["Low", "Medium", "High"].includes(item.priority))) {
    throw new Error("Invalid saved reminders");
  }
  reminders = saved;
  reminders.forEach(item => {
    if (!Array.isArray(item.acknowledged)) item.acknowledged = [];
  });
} catch {
  storageMessage = "Saved reminders could not be loaded.";
}

const reminderList = document.getElementById("reminder-list");
const reminderCount = document.getElementById("reminder-count");
const reminderForm = document.getElementById("reminder-form");
const eventName = document.getElementById("event-name");
const eventDate = document.getElementById("event-date");
const eventTime = document.getElementById("event-time");
const saveMessage = document.getElementById("save-message");
const prioritySelect = document.getElementById("priority-filter");
const reminderDialog = document.getElementById("reminder-dialog");
let lastSavedReminder = null;
let saveStatus = "idle";
let priorityFilter = "All";
let activeReminder = null;
let activeOffset = null;
let lastUpcomingCount = null;
const inputErrors = { "event-name": "", "event-date": "", "event-time": "" };

// 保存完整数组，也记住已确认的提醒。 / Save every event, including acknowledged alerts.
function saveReminders() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(reminders));
    storageMessage = "";
  } catch {
    storageMessage = "Your browser could not save these changes. Keep this page open to retain them.";
  }
}

// 不加Z：输入的日期时间按设备本地时区读取。 / Without Z, the input uses the device's local time zone.
function eventTimestamp(reminder) {
  return new Date(reminder.date + "T" + reminder.time).getTime();
}

// 返回是否符合筛选。 / Return whether this event matches the selected priority.
function matchesPriority(reminder) {
  return priorityFilter === "All" || reminder.priority === priorityFilter;
}

function upcomingReminders(now) {
  return reminders.filter(item => eventTimestamp(item) > now)
    .sort((a, b) => eventTimestamp(a) - eventTimestamp(b));
}

function timeUntil(reminder, now) {
  const minutes = Math.max(1, Math.ceil((eventTimestamp(reminder) - now) / 60000));
  if (minutes < 60) return "Starts in " + minutes + (minutes === 1 ? " minute" : " minutes");
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return "Starts in " + hours + (hours === 1 ? " hour" : " hours") + (rest ? " " + rest + " min" : "");
}

// 用textContent显示用户输入，避免把事项名称当HTML运行。 / Display event names as text, not HTML.
function makeReminderCard(reminder, past) {
  const article = document.createElement("article");
  article.className = "reminder-item";
  const title = document.createElement("h3");
  title.textContent = reminder.title;
  if (reminder === lastSavedReminder) {
    const marker = document.createElement("span");
    marker.className = "new-label";
    marker.textContent = "Just added";
    title.append(" ", marker);
  }
  const date = document.createElement("time");
  date.dateTime = reminder.date + "T" + reminder.time;
  date.textContent = reminder.date + " at " + reminder.time;
  const priority = document.createElement("p");
  priority.className = "priority-badge priority-" + reminder.priority.toLowerCase();
  priority.textContent = reminder.priority + " priority";
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-reminder";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", "Remove " + reminder.title);
  remove.addEventListener("click", () => {
    reminders = reminders.filter(item => item !== reminder);
    if (lastSavedReminder === reminder) { lastSavedReminder = null; saveStatus = "idle"; }
    saveReminders();
    render();
    // 删除后焦点回到列表入口。 / Return focus to a stable control after removing its card.
    if (past && !document.getElementById("past-section").hidden) document.querySelector("#past-section summary").focus();
    else prioritySelect.focus();
  });
  article.append(title, date, priority, remove);
  return article;
}

function renderLists(now) {
  const upcoming = upcomingReminders(now);
  lastUpcomingCount = upcoming.length;
  const visible = upcoming.filter(matchesPriority);
  reminderList.replaceChildren();
  visible.forEach(item => reminderList.appendChild(makeReminderCard(item, false)));
  reminderCount.textContent = "Showing " + visible.length + " of " + upcoming.length + " upcoming reminders";
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.textContent = upcoming.length ? "No reminders match this priority. Choose All to see your events." :
      "No upcoming reminders. Add an event to get started.";
    reminderList.appendChild(empty);
  }
  // 过期事项仍保留，收进折叠区。 / Keep past events in a collapsed section instead of deleting them.
  const past = reminders.filter(item => eventTimestamp(item) <= now)
    .sort((a, b) => eventTimestamp(b) - eventTimestamp(a));
  document.getElementById("past-section").hidden = past.length === 0;
  document.getElementById("past-count").textContent = past.length;
  const pastList = document.getElementById("past-list");
  pastList.replaceChildren();
  past.forEach(item => pastList.appendChild(makeReminderCard(item, true)));
}

function render(redrawLists = true) {
  const now = Date.now();
  // 输入反馈不重建列表，避免失焦时移除即将被点击的按钮。
  // Keep list buttons in place while updating input feedback, including on blur.
  if (redrawLists) renderLists(now);
  if (saveStatus === "saved" && lastSavedReminder) {
    saveMessage.textContent = "Reminder saved. " + lastSavedReminder.title + " was added.";
    if (!matchesPriority(lastSavedReminder)) saveMessage.textContent += " Choose All to see it; your current filter hides it.";
  } else if (saveStatus === "error") {
    saveMessage.textContent = "Check the highlighted fields, then save again.";
  } else saveMessage.textContent = "";
  saveMessage.classList.toggle("save-error", saveStatus === "error");
  Object.keys(inputErrors).forEach(id => {
    const input = document.getElementById(id);
    const error = document.getElementById(id.replace("event-", "") + "-error");
    input.setAttribute("aria-invalid", String(inputErrors[id] !== ""));
    error.textContent = inputErrors[id];
    error.hidden = inputErrors[id] === "";
  });
  document.getElementById("storage-message").textContent = storageMessage;
  updateTime();
}

// 每次读取真实系统时间，不靠计时器逐秒减数。 / Read the system clock each time, not a counted-down timer.
function updateTime() {
  const now = Date.now();
  document.getElementById("device-time").textContent = "Device time: " +
    new Date(now).toLocaleString("en-US", {
      month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
      hourCycle: "h23", timeZoneName: "short"
    });
  const upcoming = upcomingReminders(now);
  const next = upcoming[0];
  document.getElementById("up-next-title").textContent = next ? next.title : "Nothing coming up yet";
  document.getElementById("up-next-details").textContent = next ? next.date + " at " + next.time : "Add a reminder to see your next event here.";
  document.getElementById("up-next-countdown").textContent = next ? timeUntil(next, now) : "";
  document.getElementById("up-next-priority").textContent = next ? next.priority + " priority" : "";
  document.getElementById("next-reminder").classList.toggle("starting-soon", Boolean(next && dueOffset(next, now) !== null));
  // 只有事项移入或移出过去列表时才重画，时钟刷新不打断按钮焦点。
  // Redraw when events move between upcoming and past; clock ticks keep button focus.
  if (upcoming.length !== lastUpcomingCount) renderLists(now);
  checkAlerts(now);
}

// 若错过较早的时点，只提醒最近的一轮。 / If earlier alert times were missed, use only the latest window.
// 例如High只剩20分钟：[1440,60,30]都符合，取30；null表示现在不用提醒。
// High with 20 minutes left matches [1440,60,30]; choose 30. null means no alert is due.
function dueOffset(reminder, now) {
  const minutes = (eventTimestamp(reminder) - now) / 60000;
  if (minutes <= 0) return null;
  const eligible = alertMinutes[reminder.priority].filter(offset => minutes <= offset);
  return eligible.length ? Math.min(...eligible) : null;
}

// 提醒不受列表筛选影响；同一时间多条按先后依次显示。 / Alerts ignore the list filter and appear one at a time.
function checkAlerts(now) {
  if (document.hidden) return;
  if (activeReminder && (!reminders.includes(activeReminder) || dueOffset(activeReminder, now) === null)) {
    reminderDialog.close();
    activeReminder = null;
  }
  if (!activeReminder) {
    activeReminder = upcomingReminders(now).find(item => {
      const offset = dueOffset(item, now);
      return offset !== null && !item.acknowledged.includes(offset);
    }) || null;
    if (activeReminder) activeOffset = dueOffset(activeReminder, now);
  }
  if (!activeReminder) return;
  document.getElementById("alert-title").textContent = activeReminder.title;
  document.getElementById("alert-details").textContent = activeReminder.date + " at " + activeReminder.time;
  document.getElementById("alert-countdown").textContent = timeUntil(activeReminder, now);
  document.getElementById("alert-priority").textContent = activeReminder.priority + " priority";
  if (!reminderDialog.open) reminderDialog.showModal();
}

function dismissAlert() {
  if (!activeReminder) return;
  // 确认当前及更早的提醒，刷新后也不重复。 / Acknowledge this and earlier windows, including after refresh.
  // High在60分钟窗口确认会存[1440,60]，后面的30分钟窗口仍会提醒。
  // Confirming High in the 60-minute window stores [1440,60]; the later 30-minute alert remains.
  const currentOffset = dueOffset(activeReminder, Date.now());
  const latestOffset = currentOffset === null ? activeOffset : Math.min(activeOffset, currentOffset);
  activeReminder.acknowledged = [...new Set([...activeReminder.acknowledged,
    ...alertMinutes[activeReminder.priority].filter(offset => offset >= latestOffset)])];
  saveReminders();
  reminderDialog.close();
  activeReminder = null;
  render();
}

// 共用的输入设置：按位数分组，自动补符号，例如日期分成4、2、2位。
// Shared input setup: group digits and add separators, such as 4, 2, 2 for dates.
function setupNumericInput(id, groups, separator, isValid, message) {
  const input = document.getElementById(id);
  const digitLimit = groups.reduce((total, size) => total + size, 0);

  // 删除时遇到横线或冒号，也删掉相邻数字，避免光标卡在符号旁。
  // When deleting a separator, also delete the adjacent digit so editing does not get stuck.
  input.addEventListener("beforeinput", event => {
    const position = input.selectionStart;
    if (position !== input.selectionEnd) return;
    if (event.inputType === "deleteContentBackward" && input.value[position - 1] === separator) {
      input.setSelectionRange(position - 2, position);
    } else if (event.inputType === "deleteContentForward" && input.value[position] === separator) {
      input.setSelectionRange(position, position + 2);
    }
  });

  // 每次输入时只保留规定数量的数字，再补上横线或冒号。
  // On input, keep only the allowed number of digits, then add separators.
  input.addEventListener("input", () => {
    const digitsBeforeCursor = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
    const digits = input.value.replace(/\D/g, "").slice(0, digitLimit);
    let offset = 0;
    input.value = groups.map(size => {
      const part = digits.slice(offset, offset + size);
      offset += size;
      return part;
    }).filter(part => part !== "").join(separator);

    // 还原光标位置，让用户修改中间的数字时不会跳到末尾。
    // Restore the cursor so editing a middle digit does not jump to the end.
    let cursor = 0;
    let count = 0;
    while (cursor < input.value.length && count < digitsBeforeCursor) {
      if (input.value[cursor] !== separator) count += 1;
      cursor += 1;
    }
    input.setSelectionRange(cursor, cursor);
    inputErrors[id] = "";
    // input事件接着冒泡到表单，由那里改状态并render。 / The event then bubbles to the form to update state and render.
  });

  // 离开输入框时再检查，输入过程中不反复报错。
  // Validate on blur, so errors do not interrupt every keystroke.
  input.addEventListener("blur", () => {
    const invalid = input.value !== "" && !isValid(input.value);
    inputErrors[id] = invalid ? message : "";
    render(false);
  });
}

// 检查日期是否真实存在，例如平年不能有2月29日。
// Check that the date exists, including whether February 29 is valid.
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00");
  const [year, month, day] = value.split("-").map(Number);
  return year > 0 && date.getFullYear() === year && date.getMonth() + 1 === month && date.getDate() === day;
}

// 分别启用日期和时间的自动格式；时间范围是00:00到23:59。
// Set up date and time formatting; valid times run from 00:00 to 23:59.
function isValidTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

setupNumericInput("event-date", [4, 2, 2], "-", isValidDate,
  "Enter a real date using 8 digits: YYYYMMDD.");
setupNumericInput("event-time", [2, 2], ":", isValidTime,
  "Enter 4 digits from 0000 to 2359 (24-hour time).");

// 编辑清除旧反馈，筛选不会重置表单。 / Editing clears old feedback; filtering does not reset the form.
reminderForm.addEventListener("input", event => {
  saveStatus = "idle";
  if (event.target.id === "event-name") inputErrors["event-name"] = "";
  render(false);
});

reminderForm.addEventListener("submit", event => {
  event.preventDefault();
  if (saveStatus === "saved") return;
  // Save和Enter都检查每一项，直接指出哪里要修改。 / Both Save and Enter validate each field.
  inputErrors["event-name"] = eventName.value.trim() ? "" : "Enter an event name.";
  inputErrors["event-date"] = isValidDate(eventDate.value) ? "" : "Enter a real date using 8 digits: YYYYMMDD.";
  inputErrors["event-time"] = isValidTime(eventTime.value) ? "" : "Enter 4 digits from 0000 to 2359 (24-hour time).";
  const timestamp = new Date(eventDate.value + "T" + eventTime.value);
  if (!inputErrors["event-date"] && !inputErrors["event-time"]) {
    // 夏令时跳过的本地时间不能悄悄改成另一个时间。 / Reject a local time skipped by a daylight-saving change.
    const [hour, minute] = eventTime.value.split(":").map(Number);
    if (timestamp.getHours() !== hour || timestamp.getMinutes() !== minute) {
      inputErrors["event-time"] = "This time does not exist on that date in your time zone. Choose another time.";
    } else if (timestamp.getTime() <= Date.now()) {
      inputErrors["event-time"] = "Choose a future date and time. Times use your device clock.";
    }
  }
  const firstInvalid = Object.keys(inputErrors).find(id => inputErrors[id]);
  if (firstInvalid) {
    saveStatus = "error";
    render();
    document.getElementById(firstInvalid).focus();
    return;
  }
  const selectedPriority = reminderForm.querySelector('input[name="priority"]:checked');
  const priority = selectedPriority ? selectedPriority.value : "low";
  const reminder = {
    title: eventName.value.trim(), date: eventDate.value, time: eventTime.value,
    priority: priority.charAt(0).toUpperCase() + priority.slice(1), acknowledged: []
  };
  reminders.push(reminder);
  lastSavedReminder = reminder;
  saveStatus = "saved";
  saveReminders();
  reminderForm.reset();
  render();
});

prioritySelect.addEventListener("change", event => { priorityFilter = event.target.value; render(); });
document.getElementById("dismiss-reminder").addEventListener("click", dismissAlert);
// Escape等同于Got it。 / Escape acknowledges the alert too.
reminderDialog.addEventListener("cancel", event => { event.preventDefault(); dismissAlert(); });
// 返回页面或唤醒电脑时重新核对，不承诺后台闹钟。 / Recheck on return or wake; this is not a background alarm.
document.addEventListener("visibilitychange", () => { if (!document.hidden) updateTime(); });
window.addEventListener("focus", updateTime);
render();
setInterval(updateTime, 1000);
