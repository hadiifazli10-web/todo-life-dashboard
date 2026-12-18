# To-Do List Life Dashboard

A personal start-page dashboard built with plain HTML, CSS, and JavaScript.
It shows a live greeting header, a Pomodoro timer, a to-do list, and quick
links to favorite websites. There is no backend and no framework: everything
runs in the browser, and all data is stored locally with the Local Storage
API.

## Features

- Greeting header with a live clock (updates every second), the full date,
  and a time-based greeting (morning / afternoon / evening / night).
- Custom name: set your name once and the greeting uses it every visit.
- Pomodoro timer with Start, Stop, and Reset, an editable duration
  (1 to 120 minutes), a tab-title countdown while running, and a soft beep
  when the session finishes.
- To-do list with add, edit (inline), complete (checkbox), delete,
  duplicate prevention, and sorting (newest, oldest, A to Z; completed
  tasks always sink to the bottom).
- Quick links with URL validation: entries such as `example.com` are saved
  as `https://example.com`, and invalid addresses are rejected.
- Light / dark theme toggle.
- Responsive layout that adapts from phones to wide desktops.
- Tasks, links, user name, theme, and timer duration all persist in
  Local Storage.

## How to run

No build step or installation is needed.

1. Open `index.html` directly in Chrome, Firefox, Edge, or Safari
   (double-click it, or drag it into a browser window).
2. Or serve the folder locally, which is closest to the GitHub Pages
   environment:

   ```
   cd todo-life-dashboard
   python -m http.server 8000
   ```

   Then open <http://localhost:8000>.

## How to test

- Greeting: check that the clock ticks every second and that the greeting
  word matches the time of day. Use "Edit name", save a name, and reload the
  page; the name should still appear.
- Timer: start it and watch the countdown, stop it mid-session and restart
  from the same value, and reset it back to the full duration. Change the
  duration (for example to 1 minute) and reload to confirm it is remembered.
- To-dos: add a task, try adding the same text again (it is rejected),
  edit a task and press Enter, tick it complete, delete it, reload the page
  after each change, and try each sort option.
- Links: add `github.com`, add an invalid value such as `not a site` (it is
  rejected), open a saved link in a new tab, delete one, and reload.
- Theme: toggle dark mode and reload; the choice should persist.
- Responsive: resize the window to phone width and back; the cards stack
  into one column and the buttons remain usable.
- Persistence: refresh the page or close and reopen the browser; tasks,
  links, name, theme, and duration should all survive.

## Project structure

```
todo-life-dashboard/
├── index.html      semantic page structure
├── css/
│   └── style.css   layout, purple gradient theme, dark mode, responsive rules
└── js/
    └── script.js   clock, timer, tasks, links, storage, and theme logic
```

## GitHub Pages deployment

1. Push this folder's contents (including the `.kiro` folder that sits
   beside it in the repository) to a GitHub repository.
2. In the repository settings, open Pages and set the source to your
   branch (for example `main`) with the `/ (root)` folder.
3. If the repository holds the whole camp workspace instead of only this
   project, deploy from the `/todo-life-dashboard` folder instead, and the
   site will be published at
   `https://<username>.github.io/<repo>/todo-life-dashboard/`.

All asset paths in the page are relative, so it works both at a domain root
and under a sub-path.
