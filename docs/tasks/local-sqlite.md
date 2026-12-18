# Local SQLite persistence

## Acceptance

- The regular loopback development command persists the teaching scenario in a local SQLite file using Node 24. Static builds and the optional browser mode keep the existing browser storage.
- An empty database can import a valid save from this browser once. Existing databases and unreadable browser saves are protected. Keep JSON export and import for recovery and moving between modes.
- A stale tab cannot replace a newer snapshot. Keep unsaved edits available for export and permit reload to recover the latest snapshot.
- Verify the actual development entry point, data persistence after restarting Vite, preservation of earlier data, and the static application checks. Follow the existing settings, privacy and status component patterns.

## Verification

- Passed formatting, design system checks, lint, types, 35 unit tests, baseline validation, the static build and 39 Playwright scenarios with the installed Chromium revision 1223. The Playwright check used a temporary executable override.
- In an isolated loopback browser run, a valid localStorage scenario filled an empty SQLite database and stayed in the browser as a copy. Edits survived a Vite restart. A second browser could read the scenario, export its stale edits and reload the newer save. An attempted stale reset was rejected. Valid import and invalid or oversized input were exercised. Vite denied direct download of the database file.
- Inspected the local SQLite settings at 320 px. Rehearsed the static build rollback on the same origin and verified that the application and calibration remained available through the version change.
- Started the real checkout on port 3001 and confirmed the local API returned HTTP 200. The browser test data was stored only in the isolated checkout.
