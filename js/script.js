/* ============================================================
   To-Do List Life Dashboard - application logic
   Vanilla JavaScript only. All data is kept in Local Storage.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Storage helpers ---------- */

  var STORAGE_KEYS = {
    tasks: "tdl.tasks",
    links: "tdl.links",
    name: "tdl.name",
    theme: "tdl.theme",
    duration: "tdl.duration"
  };

  function loadSetting(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function saveSetting(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Storage may be blocked (private mode, quota). The app still works
         for the current page view; it just will not persist. */
    }
  }

  /* ---------- Shortcut helpers ---------- */

  function $(id) {
    return document.getElementById(id);
  }

  function setText(element, text) {
    element.textContent = text;
  }

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function showError(element, message) {
    setText(element, message);
    element.classList.remove("hidden");
  }

  function clearError(element) {
    setText(element, "");
    element.classList.add("hidden");
  }

  /* ============================================================
     Greeting: clock, date, greeting word, custom name
     ============================================================ */

  var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  function greetingWord(hour) {
    if (hour < 5) {
      return "Good night";
    }
    if (hour < 12) {
      return "Good morning";
    }
    if (hour < 18) {
      return "Good afternoon";
    }
    return "Good evening";
  }

  function padTwo(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function updateClock() {
    var now = new Date();
    setText($("clock"),
      padTwo(now.getHours()) + ":" + padTwo(now.getMinutes()) + ":" + padTwo(now.getSeconds()));
    setText($("date-line"),
      WEEKDAYS[now.getDay()] + ", " + now.getDate() + " " + MONTHS[now.getMonth()] + " " + now.getFullYear());
    setText($("greeting-text"), greetingWord(now.getHours()));
  }

  function applyName() {
    var name = userName || "";
    setText($("greeting-name"), name ? ", " + name + "!" : "!");
  }

  var userName = loadSetting(STORAGE_KEYS.name, "");
  applyName();

  $("edit-name-btn").addEventListener("click", function () {
    $("name-form").classList.remove("hidden");
    $("name-input").value = userName;
    $("name-input").focus();
    $("name-input").select();
  });

  $("name-cancel-btn").addEventListener("click", function () {
    $("name-form").classList.add("hidden");
  });

  $("name-form").addEventListener("submit", function (event) {
    event.preventDefault();
    userName = $("name-input").value.trim().slice(0, 30);
    saveSetting(STORAGE_KEYS.name, userName);
    applyName();
    $("name-form").classList.add("hidden");
  });

  updateClock();
  window.setInterval(updateClock, 1000);

  /* ============================================================
     Theme toggle (light / dark)
     ============================================================ */

  var themeToggle = $("theme-toggle");

  function syncThemeControls() {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    setText($("theme-icon"), isDark ? "\u2600" : "\u263E");
    setText($("theme-label"), isDark ? "Light mode" : "Dark mode");
  }

  themeToggle.addEventListener("click", function () {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      saveSetting(STORAGE_KEYS.theme, "light");
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      saveSetting(STORAGE_KEYS.theme, "dark");
    }
    syncThemeControls();
  });

  syncThemeControls();

  /* ============================================================
     Pomodoro timer
     ============================================================ */

  var DEFAULT_DURATION = 25;

  function sanitizeDuration(value) {
    var count = Math.floor(Number(value));
    if (!isFinite(count)) {
      count = DEFAULT_DURATION;
    }
    if (count < 1) { count = 1; }
    if (count > 120) { count = 120; }
    return count;
  }

  var durationMinutes = sanitizeDuration(loadSetting(STORAGE_KEYS.duration, DEFAULT_DURATION));
  var remainingSeconds = durationMinutes * 60;
  var timerRunning = false;
  var timerInterval = null;

  var timerDisplay = $("timer-display");
  var timerStatus = $("timer-status");
  var durationInput = $("duration-input");

  durationInput.value = String(durationMinutes);

  function renderTimer() {
    var minutes = Math.floor(remainingSeconds / 60);
    var seconds = remainingSeconds % 60;
    setText(timerDisplay, padTwo(minutes) + ":" + padTwo(seconds));
    document.title = timerRunning
      ? padTwo(minutes) + ":" + padTwo(seconds) + " - To-Do Life Dashboard"
      : "To-Do List Life Dashboard";
  }

  function stopTicking(statusMessage) {
    timerRunning = false;
    if (timerInterval !== null) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
    setText(timerStatus, statusMessage);
    renderTimer();
  }

  function playEndBeep() {
    try {
      var AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        return;
      }
      var context = new AudioContext();
      var oscillator = context.createOscillator();
      var gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.25, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.2);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 1.2);
    } catch (error) {
      /* Sound is a nice-to-have; ignore failures. */
    }
  }

  $("timer-start").addEventListener("click", function () {
    if (timerRunning) {
      return;
    }
    if (remainingSeconds <= 0) {
      remainingSeconds = durationMinutes * 60;
    }
    timerRunning = true;
    setText(timerStatus, "Focusing\u2026 stay on task!");
    timerDisplay.classList.remove("is-done");
    renderTimer();
    timerInterval = window.setInterval(function () {
      remainingSeconds -= 1;
      if (remainingSeconds <= 0) {
        remainingSeconds = 0;
        renderTimer();
        stopTicking("Session complete! Take a short break.");
        timerDisplay.classList.add("is-done");
        playEndBeep();
        return;
      }
      renderTimer();
    }, 1000);
  });

  $("timer-stop").addEventListener("click", function () {
    stopTicking(timerRunning ? "Paused at " + timerDisplay.textContent : "Ready to focus");
  });

  $("timer-reset").addEventListener("click", function () {
    stopTicking("Ready to focus");
    remainingSeconds = durationMinutes * 60;
    timerDisplay.classList.remove("is-done");
    renderTimer();
  });

  function applyNewDuration() {
    durationMinutes = sanitizeDuration(durationInput.value);
    durationInput.value = String(durationMinutes);
    saveSetting(STORAGE_KEYS.duration, durationMinutes);
    stopTicking("Duration set to " + durationMinutes + " minutes");
    remainingSeconds = durationMinutes * 60;
    timerDisplay.classList.remove("is-done");
    renderTimer();
  }

  $("duration-apply").addEventListener("click", applyNewDuration);

  durationInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      applyNewDuration();
    }
  });

  renderTimer();

  /* ============================================================
     To-do list
     ============================================================ */

  var tasks = loadSetting(STORAGE_KEYS.tasks, []);
  if (!Array.isArray(tasks)) {
    tasks = [];
  }

  var taskList = $("task-list");
  var taskForm = $("task-form");
  var taskInput = $("task-input");
  var taskError = $("task-error");
  var taskSort = $("task-sort");

  function saveTasks() {
    saveSetting(STORAGE_KEYS.tasks, tasks);
  }

  function sortedTasks() {
    var copy = tasks.slice();
    var mode = taskSort.value;
    if (mode === "oldest") {
      copy.sort(function (a, b) { return a.createdAt - b.createdAt; });
    } else if (mode === "alpha") {
      copy.sort(function (a, b) {
        return a.text.toLowerCase().localeCompare(b.text.toLowerCase());
      });
    } else {
      copy.sort(function (a, b) { return b.createdAt - a.createdAt; });
    }
    /* Completed tasks always sink to the bottom, in every sort mode. */
    copy.sort(function (a, b) { return Number(a.done) - Number(b.done); });
    return copy;
  }

  function renderTasks() {
    taskList.textContent = "";

    sortedTasks().forEach(function (task) {
      var item = document.createElement("li");
      item.className = "task-item" + (task.done ? " is-done" : "");

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task-check";
      checkbox.checked = task.done;
      checkbox.setAttribute("aria-label", "Mark \"" + task.text + "\" as complete");
      checkbox.addEventListener("change", function () {
        task.done = checkbox.checked;
        saveTasks();
        renderTasks();
      });
      item.appendChild(checkbox);

      var label = document.createElement("span");
      label.className = "task-text";
      setText(label, task.text);
      item.appendChild(label);

      var editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "btn btn-ghost btn-small";
      setText(editButton, "Edit");
      editButton.setAttribute("aria-label", "Edit task \"" + task.text + "\"");
      editButton.addEventListener("click", function () {
        startTaskEdit(item, task, label);
      });
      item.appendChild(editButton);

      var deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-danger";
      setText(deleteButton, "Delete");
      deleteButton.setAttribute("aria-label", "Delete task \"" + task.text + "\"");
      deleteButton.addEventListener("click", function () {
        tasks = tasks.filter(function (candidate) { return candidate.id !== task.id; });
        saveTasks();
        renderTasks();
      });
      item.appendChild(deleteButton);

      taskList.appendChild(item);
    });

    var openCount = tasks.filter(function (task) { return !task.done; }).length;
    setText($("task-count"),
      tasks.length === 0 ? "" : openCount + " open / " + tasks.length + " total");

    $("task-empty").classList.toggle("hidden", tasks.length !== 0);
  }

  /* Inline editing: replace the label with a text input, save on Enter
     or blur, cancel with Escape. */
  function startTaskEdit(item, task, label) {
    var input = document.createElement("input");
    input.type = "text";
    input.maxLength = 120;
    input.value = task.text;

    var finished = false;
    function finish(nextText) {
      if (finished) {
        return;
      }
      finished = true;
      var cleaned = String(nextText === undefined ? task.text : nextText).trim().slice(0, 120);
      if (cleaned) {
        var duplicate = tasks.some(function (candidate) {
          return candidate.id !== task.id &&
            candidate.text.toLowerCase() === cleaned.toLowerCase();
        });
        if (duplicate) {
          showError(taskError, "That task already exists.");
        } else {
          task.text = cleaned;
          clearError(taskError);
        }
      }
      saveTasks();
      renderTasks();
    }

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        finish(input.value);
      } else if (event.key === "Escape") {
        event.preventDefault();
        finished = true;
        renderTasks();
      }
    });
    input.addEventListener("blur", function () {
      finish(input.value);
    });

    label.parentNode.replaceChild(input, label);
    input.focus();
    input.select();
  }

  taskForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError(taskError);

    var text = taskInput.value.trim().slice(0, 120);
    if (!text) {
      showError(taskError, "Please type a task first.");
      taskInput.focus();
      return;
    }

    var duplicate = tasks.some(function (task) {
      return task.text.toLowerCase() === text.toLowerCase();
    });
    if (duplicate) {
      showError(taskError, "That task is already on your list.");
      taskInput.focus();
      return;
    }

    tasks.push({
      id: createId(),
      text: text,
      done: false,
      createdAt: Date.now()
    });
    saveTasks();
    renderTasks();
    taskInput.value = "";
    taskInput.focus();
  });

  taskSort.addEventListener("change", renderTasks);

  renderTasks();

  /* ============================================================
     Quick links
     ============================================================ */

  var links = loadSetting(STORAGE_KEYS.links, []);
  if (!Array.isArray(links)) {
    links = [];
  }

  var linkList = $("link-list");
  var linkForm = $("link-form");
  var linkNameInput = $("link-name-input");
  var linkUrlInput = $("link-url-input");
  var linkError = $("link-error");

  function saveLinks() {
    saveSetting(STORAGE_KEYS.links, links);
  }

  /* Accepts "example.com" or "https://example.com/page" and returns a full
     https URL, or null when the input cannot be a real website address. */
  function normalizeUrl(raw) {
    var trimmed = String(raw || "").trim();
    if (!trimmed) {
      return null;
    }
    var candidate = /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
    var url;
    try {
      url = new URL(candidate);
    } catch (error) {
      return null;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (!url.hostname || url.hostname.indexOf(".") === -1) {
      return null; /* rejects "abc", localhost, and similar non-sites */
    }
    return url.href;
  }

  function renderLinks() {
    linkList.textContent = "";

    links.forEach(function (link) {
      var item = document.createElement("li");
      item.className = "link-item";

      var anchor = document.createElement("a");
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      setText(anchor, link.name);

      var host = document.createElement("span");
      host.className = "link-host";
      try {
        setText(host, new URL(link.url).hostname);
      } catch (error) {
        setText(host, link.url);
      }
      anchor.appendChild(host);
      item.appendChild(anchor);

      var deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-danger";
      setText(deleteButton, "Delete");
      deleteButton.setAttribute("aria-label", "Delete link \"" + link.name + "\"");
      deleteButton.addEventListener("click", function () {
        links = links.filter(function (candidate) { return candidate.id !== link.id; });
        saveLinks();
        renderLinks();
      });
      item.appendChild(deleteButton);

      linkList.appendChild(item);
    });

    $("link-empty").classList.toggle("hidden", links.length !== 0);
  }

  linkForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError(linkError);

    var name = linkNameInput.value.trim().slice(0, 40);
    var url = normalizeUrl(linkUrlInput.value);

    if (!name) {
      showError(linkError, "Please give the link a name.");
      linkNameInput.focus();
      return;
    }
    if (!url) {
      showError(linkError, "That does not look like a website address. Try something like example.com");
      linkUrlInput.focus();
      return;
    }

    links.push({ id: createId(), name: name, url: url });
    saveLinks();
    renderLinks();
    linkNameInput.value = "";
    linkUrlInput.value = "";
    linkNameInput.focus();
  });

  renderLinks();
})();
