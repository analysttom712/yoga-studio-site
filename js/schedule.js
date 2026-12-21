/* ==========================================================
   Riverbend Yoga Studio - schedule.js
   Class schedule filter for the Home page.
   - Class data lives in an array of objects.
   - Filter buttons update the schedule list without reloading.
   - The chosen class type is saved in localStorage, restored when
     the page opens, and used to pre-fill the Events form.
   ========================================================== */

const STORAGE_KEY = "riverbendClassType";

/* Each class on the weekly schedule */
const classes = [
  { day: "Monday",    type: "gentle",      name: "Gentle Flow", time: "9:00 a.m." },
  { day: "Monday",    type: "gentle",      name: "Gentle Flow", time: "6:00 p.m." },
  { day: "Tuesday",   type: "vinyasa",     name: "Vinyasa",     time: "7:00 a.m." },
  { day: "Tuesday",   type: "vinyasa",     name: "Vinyasa",     time: "5:30 p.m." },
  { day: "Wednesday", type: "gentle",      name: "Gentle Flow", time: "9:00 a.m." },
  { day: "Wednesday", type: "gentle",      name: "Gentle Flow", time: "6:00 p.m." },
  { day: "Thursday",  type: "vinyasa",     name: "Vinyasa",     time: "7:00 a.m." },
  { day: "Thursday",  type: "vinyasa",     name: "Vinyasa",     time: "5:30 p.m." },
  { day: "Friday",    type: "restorative", name: "Restorative", time: "6:30 p.m." },
  { day: "Saturday",  type: "gentle",      name: "Gentle Flow", time: "10:00 a.m." }
];

/* Filter options shown as buttons */
const filters = [
  { value: "all",         label: "All classes" },
  { value: "gentle",      label: "Gentle" },
  { value: "vinyasa",     label: "Vinyasa" },
  { value: "restorative", label: "Restorative" }
];

/* ---------- Storage ---------- */
function loadSavedType() {
  const saved = localStorage.getItem(STORAGE_KEY);
  const isKnown = filters.some(function (filter) {
    return filter.value === saved;
  });
  return isKnown ? saved : "all";
}

function saveType(type) {
  if (type === "all") {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, type);
  }
}

/* ---------- Data ---------- */
function getClassesByType(type) {
  if (type === "all") {
    return classes;
  }
  return classes.filter(function (item) {
    return item.type === type;
  });
}

function getLabel(type) {
  const match = filters.find(function (filter) {
    return filter.value === type;
  });
  return match ? match.label : "";
}

/* ---------- Rendering ---------- */
function renderButtons(container, activeType) {
  container.innerHTML = "";
  filters.forEach(function (filter) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.textContent = filter.label;
    button.dataset.type = filter.value;
    button.setAttribute("aria-pressed", String(filter.value === activeType));
    container.appendChild(button);
  });
}

function renderList(list, type) {
  const matches = getClassesByType(type);
  list.innerHTML = "";
  matches.forEach(function (item) {
    const li = document.createElement("li");
    li.textContent = item.day + ": " + item.name + ", " + item.time;
    list.appendChild(li);
  });
}

function renderSummary(summary, type) {
  const count = getClassesByType(type).length;
  const noun = count === 1 ? "class" : "classes";
  if (type === "all") {
    summary.textContent = "Showing all " + count + " weekly classes.";
  } else {
    summary.textContent = "Showing " + count + " " + getLabel(type) + " " + noun +
      ". We'll remember this choice and add it to your request form.";
  }
}

function updateSchedule(type, parts) {
  renderButtons(parts.buttons, type);
  renderList(parts.list, type);
  renderSummary(parts.summary, type);
}

/* ---------- Setup ---------- */
function initScheduleFilter() {
  const parts = {
    buttons: document.getElementById("schedule-filters"),
    list: document.getElementById("schedule-list"),
    summary: document.getElementById("schedule-summary")
  };

  if (!parts.buttons || !parts.list || !parts.summary) {
    return;
  }

  parts.buttons.addEventListener("click", function (event) {
    const button = event.target.closest(".filter-button");
    if (!button) {
      return;
    }
    const type = button.dataset.type;
    saveType(type);
    updateSchedule(type, parts);
    parts.buttons.querySelector('[data-type="' + type + '"]').focus();
  });

  updateSchedule(loadSavedType(), parts);
}

document.addEventListener("DOMContentLoaded", initScheduleFilter);