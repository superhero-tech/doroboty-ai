# Calibration inside the application form

## Intent and acceptance criteria

Move candidate calibration into `/#/aplikuj/:slug`, directly below “Dlaczego pasujesz do tej roli?” and before approval/send controls. Reuse the question/options/priority configuration and scoring. Remove the separate offer calibration CTA. A configured offer requires one choice per closed question; the open answer remains optional. Send the application and its calibration atomically through the existing approval flow. Saving a draft also preserves partial calibration answers and the open comment; editing them resets approval. Jobs without calibration retain their current flow.

Keep existing submitted calibrations and recruiter results intact. If a candidate already sent a preliminary calibration, show its answers read-only in the application and reuse that snapshot on submission. Old unsent calibration URLs redirect to the application; old submitted URLs can still display their saved confirmation. No duplicate calibration per candidate/job, no points or weights in candidate UI, and no successful application or calibration on validation failure.

## Owners and design

Reuse ApplyPage's existing application-form sections, C01/C02 controls, native radio groups and existing calibration reading styles. Render one integrated section, without a nested form or another card. Preserve draft/legacy fields, validation focus, CV, consent and successful-submit motion. Affected owners: workspace.tsx, calibration-pages.tsx, model.ts, calibration.ts, marketplace.tsx and scoped calibration.css. No shared primitive, global token or immutable kit changes.

## Validation

Run ./scripts/verify; verify atomic submit, incomplete calibration, saved partial drafts, existing snapshots and no-calibration jobs. Update the calibration browser journeys for the new entry/location, main answer, approval, combined send, recruiter ranking, keyboard and desktop/mobile views. Keep the known installed Chromium fallback separate from the default missing-browser gate. Review the final diff and record actual results below.

## Outcome

Implemented. ApplyPage now renders the integrated calibration immediately after the main answer and uses its existing single form, approval, save-draft and submit controls. The standalone offer CTA is removed. A shared record helper validates/snapshots calibration in both the combined submit and legacy operation; the combined transition commits only after both records validate. Partial choices/comments persist in drafts. Existing preliminary snapshots are reused unchanged, and legacy URLs retain the compatibility behavior described above. FEATURES.md CAL-02/CAL-04 and the calibration journeys reflect the new flow.

Executed validation:

- Formatting, source-kit integrity/six reference tests, ESLint, TypeScript, all 34 unit tests, baseline packet validation and static build passed through `./scripts/verify`.
- Its default browser step remains blocked by the already documented missing headless Chromium revision 1243. No browser installation or project configuration workaround was added.
- All 36 browser journeys passed in one run with the existing external `/private/tmp/doroboty-calibration-playwright.config.mjs` and installed Chromium 1223. This covers the updated eight-option/three-weight/two-candidate combined-submission and ranking journey; immediate DOM placement after the answer; required-question focus/input retention; legacy calibration links; partial draft/reload; approval reset after a choice change; native radio keyboard behavior; mobile layouts and Axe checks; plus all existing application/CV/consent/history/ownership journeys.
- New domain checks verify no application/calibration is committed for missing choices, missing approval or an invalid main answer; a valid submit creates both records with the same timestamp; partial calibration drafts round-trip through export/import; existing snapshots survive changed scoring without duplicate records and legacy sources remain preserved.
- Inspected the user's live, locally created offer/application in the in-app browser: its four questions appear directly below the main answer and before approval/send. No user response or application was sent during that inspection.
- Visually reviewed generated 1280px and 390px captures in `artifacts/calibration-in-application/`; the journey also checks 320px. The section reuses the existing outlined sheet, controls and serif/sans typography, without a nested card/form. The immutable source kit and global controls remain unchanged.
- Separate final review traced draft and submit payloads, removed CTA, redirect/read-only compatibility, snapshot reuse and recruiter scoring. `git diff --check` passed. No CI, publishing or human design approval is claimed.
