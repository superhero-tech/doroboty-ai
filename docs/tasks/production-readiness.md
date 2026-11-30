# Production readiness for the first Netlify publication

## Intent

Prepare the prototype for publication on Netlify for AIPH3 course participants (fewer than 100 people), following the production-readiness audit in [docs/production-readiness.html](../production-readiness.html).

Decisions confirmed by the participant on 2026-11-30:

1. Hosting: Netlify free plan, connected to the GitHub repository.
2. Audience: course participants and the people they test with, fewer than 100.
3. Owner: the participant fixes outages; participants report problems in the course channel. Usual recovery is republishing the previous Netlify deploy.
4. A friendly local error screen replaces the blank page after an unexpected render error. No remote error collection.
5. Two open tabs overwriting each other remains a documented limitation (FEATURES.md SYS-10).

## Acceptance criteria

- An unexpected render error shows a Polish C17 recovery screen (`pp-empty-state`) with a focused heading, explaining that browser data was not deleted.
- The screen offers: download of the raw stored scenario (when present), page reload, and navigation to data settings (import/reset with existing confirmations). Navigating by hash resets the screen.
- Nothing is sent over the network and no private text is logged by the app.
- The download contains exactly the stored localStorage value, even if it cannot be parsed.
- `netlify.toml` builds with Node 24 using `npm run build` and publishes `dist`. Hash routing needs no redirects.
- A short publication guide covers the first Netlify setup, post-publish smoke check, rollback (including exporting data before rolling back across I1) and who responds.
- Browser test covers the crash screen at desktop and mobile widths with keyboard access; existing journeys still pass.
- FEATURES.md records the behavior change.
- `docs/production-readiness.html` is ignored by Prettier because the renderer owns its embedded state.

## Evidence

Local run on 2026-11-30 (macOS 13, Node 24.22.3):

- `format:check`, `design-system:check`, `lint`, `typecheck`, Vitest (5 files / 33 tests), `verify:packet`, `build`: all exit 0.
- Browser tests: Playwright 1.63 cannot install Chromium on macOS 13, so the suite ran in Google Chrome 158 (`channel: "chrome"`) via a temporary config outside the repo. 36 passed. 2 failed (`prototype.spec.ts:42`, CV PDF): every functional assertion passed. The final no-external-request check counted only Chrome's built-in PDF viewer requests (`chrome-extension://`, `chrome://`), with 0 network requests. CI with Playwright Chromium has not been run for this change.
- New test "unexpected render error shows recovery with stored data" passes at 1280px and 390px. Desktop and mobile crash-screen screenshots were compared with the C17 recovery pattern.
- `npm audit --omit=dev`: 0 vulnerabilities.
- Readiness report: preparation 77% (14/18). Open: CI result, Netlify plan limits, recovery rehearsal on the live project, accepted cross-tab limitation.
