# Optional job calibration

## Intent and acceptance criteria

Add an optional Calibration section to the existing employer job editor. Recruiters can add/remove closed questions, each with 2–8 named options and nonnegative points (including zero), and select must have (×1), should have (×0.8), or nice to have (×0.6) per question. Do not impose a question-count limit. An optional final open question has no points and its answer is optional.

Candidates enter from the published offer and send a separate preliminary calibration, choosing exactly one answer to every closed question. Missing answers must preserve input and focus the first unanswered question. Sending does not create a full application. One submission per candidate/job; retain submitted question/option/priority snapshots, identity and answers across reload and import/export. Derive scores from recruiter-configured points, never candidate-supplied totals. Candidate screens omit weights and points. Existing jobs and version-1 saves remain usable without calibration.

Recruiters access results from their own offer, inspect answers and weighted totals, and compare candidates in descending score order within the same question/scoring configuration. Separate configuration groups keep edited scoring schemes comparable; snapshot scores survive later offer/profile edits. The open answer is displayed without an automatic score. Existing application/MatchScore flows remain intact.

## Routes, owners and design mapping

- `/#/app/oferty/nowa`, `/#/app/oferty/:id`: EmployerJobEditor and a scoped CalibrationEditor.
- `/#/oferty/:slug`: existing offer actions plus the optional calibration entry.
- `/#/kalibracja/:slug`: candidate questionnaire and immutable sent confirmation.
- `/#/app/oferty/:id/kalibracje`: own-company results and answer breakdowns.
- Shared Zod configuration/submission validation and scoring, model transition and version-1 local persistence.
- Compose source C01 actions, C02 inputs, C03 select, C13 BackLink, C19 status and C22 reading hierarchy with existing host controls and outlined surfaces. Native radio groups provide single-choice keyboard semantics, a documented host extension. Reuse local Geist Serif 400, paper/white/ink/pink, radii 10/18/24 and existing controls. Keep the immutable kit unchanged; no global theme or primitive changes.

## Validation plan

Run ./scripts/verify; focused domain regressions for weights, completeness, forged/duplicate selections, snapshots, ownership and legacy imports; browser journeys for configuring eight options, optional omission, candidate validation/send, ranking and reload. Compare source catalog and affected app screens at 1280/390px; inspect 320px and intermediate reflow, long content, keyboard add/remove/radio/disclosure states and errors. Record actual outcomes and environmental blockers below.

## Outcome

Implemented on `feat/job-calibration`. No dependency, global primitive/theme or immutable-kit changes. The existing offer editor, published-offer actions and employer job list compose the new feature. Scoring and configuration validation are shared with domain transitions; state/import validation keeps saved snapshots independent of later configuration edits.

### Executed checks

- TypeScript/static build, formatting, ESLint, baseline packet validation, 32 unit tests and the immutable reference's 67-file/333-reference/six-test check passed.
- `./scripts/verify` ran through the static build successfully. Its browser phase could not launch the lockfile's Chromium headless-shell revision 1243, which is not installed. No browser/system installation was performed.
- A temporary external Playwright configuration in `/private/tmp/doroboty-calibration-playwright.config.mjs` selected the already installed headless Chromium revision 1223. All 34 existing browser journeys and the new eight-option/three-weight/two-candidate/ranking journey passed in the full run. The second new journey passed after correcting its geometry selector to measure visible controls rather than Base UI's hidden select input. Browser execution is local evidence using that explicit executable, not a claim that the default browser command or CI passed.
- The new journeys exercised mandatory answers with retained selections and first-error focus, hidden candidate scoring, unscored open context, separate preliminary submission, result order/weighted breakdown, reload, wrong-company exclusion, removal focus, native radio arrow-key behavior, absence on legacy offers and Axe checks without serious/critical violations on the editor/questionnaire.
- Editor geometry checked at 1280, 1100, 850, 701, 700, 601, 600, 390 and 320px; questionnaire captures at 1280/390/320px. Long Polish questions and answers wrap; visible controls remain within the viewport. Screenshots are in ignored `artifacts/calibration/`.
- Live application inspected at port 3001 alongside the reference catalog at port 8952. Computed heading font/weight match (`Geist Serif`, 400); control font/radius match (Arial/system sans, 18px). Screenshots show the same white/paper surfaces, ink contours and shared action treatment. Native radio groups and question-editor layout are task-specific host compositions, not claimed standalone kit components.
- Separate final review traced configuration → publication → candidate choices → validated snapshot → score/result grouping and checked legacy defaults, stable IDs, role boundaries and the final diff. No changes to full-application decisions or scenario MatchScore. Existing unrelated company-page findings remain outside this task.

The final open question and its answer are optional and unscored; this was stated during implementation. Contributions and their sum round to two decimal places. Question count has no imposed cap. Comparison groups separate responses with different saved question/point configurations. Persistence remains the prototype's browser-local scenario.

### Browser-comment copy corrections

Shorten each visible points label to “Punkty”, retaining its option-specific accessible name. Replace the final open-question field placeholder with the user's exact wording: “Jeśli chcesz, możesz skomentować odpowiedzi do powyższych pytań.” This changes copy only: keep current values and optional question behavior. FEATURES.md was reviewed; CAL-01–CAL-04 remain accurate and require no behavior update. Reuse the existing browser journeys rather than adding tests for literal text substitutions.

Verified both corrections in the live browser. Formatting, lint, types, all 32 unit tests, kit checks, packet checks and build passed again; the default browser gate still requires absent Chromium revision 1243. Both calibration browser journeys passed using the existing external configuration and installed Chromium 1223 (2/2). Final diff whitespace check passed.
