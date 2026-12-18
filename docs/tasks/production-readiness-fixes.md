# Production readiness fixes

## Intent and acceptance

- Explain the simulated purpose of Match Score beside the visible percentage on candidate and employer lists and records.
- Serialize browser writes and guard them with the last saved snapshot, including confirmed import and reset. A stale tab keeps ordinary changes available for export, preserves the newer saved scenario, and explains how to recover.
- Keep compatibility with existing saves and preserve the export path when protected persistence is unavailable. Verify the cross-tab flow and score context on desktop and a narrow screen.

## Verification

- Formatting, design system checks, lint, type checking, 34 unit tests, baseline packet validation and the static build passed under Node 24.24.0.
- All 39 browser scenarios passed with the installed Chromium revision 1223 and a temporary Playwright configuration. The default local run could not start the preview server inside the sandbox. The installed browser differs from the revision expected by the default Playwright configuration.
- The new scenarios covered conflicting writes, export, stale import and reset, reload recovery and the fallback in browsers without storage locking. The score explanation was checked in both role views and visually reviewed on the desktop list and a 320 px record.
