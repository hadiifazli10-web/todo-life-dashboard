# Product steering - To-Do List Life Dashboard

## What this project is

A browser-only personal dashboard for a 5-day coding camp: greeting header,
Pomodoro timer, to-do list, and quick links. Plain HTML, CSS, and vanilla
JavaScript. No backend, no frameworks, no build step.

## Non-negotiable constraints

- Vanilla JavaScript only. Do not introduce React, Vue, jQuery, or any npm
  dependency.
- Persistence must use the browser Local Storage API, namespaced under the
  `tdl.` key prefix, with storage access wrapped in `try/catch` so private
  browsing cannot break the page.
- Data written to storage must always be JSON, and arrays read from storage
  must be validated before use.
- Folder layout stays `index.html`, `css/style.css`, `js/script.js`.
- No external CDNs, fonts, or icon libraries; loading must stay fast and the
  page must work offline once opened.

## Conventions

- State changes follow one pattern: mutate the in-memory array, save it to
  storage, then re-render the list from that array.
- Render DOM with `document.createElement` and `textContent`, never by
  concatenating user input into `innerHTML`.
- User-visible text must never be assumed safe: trim it, cap its length,
  and escape by construction.
- Themes are CSS custom properties on `:root`, switched through the
  `data-theme` attribute on `<html>`; the saved theme is applied by an
  inline script in `<head>` before first paint.
- Keep code compatible with current Chrome, Firefox, Edge, and Safari:
  avoid bleeding-edge syntax.
- Anchors to external sites use `target="_blank" rel="noopener noreferrer"`.
