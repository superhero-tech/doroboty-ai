# Calibration results in candidate records

## Intent and acceptance criteria

Show the weighted calibration total on employer candidate-list cards directly below the existing Match Score, labelled “Kalibracja”. Preserve the existing Match Score and scoring formulas. Display a real zero as 0 points and missing calibration explicitly without inventing a score.

Application records have three tabs, in order: Odpowiedź, CV, Kalibracja. The new tab reads the submitted snapshot's questions, chosen answers and optional open response. Employer viewers can see weighted points; candidates can read their own submitted answers without recruiter scoring. Match by candidate/job/company after the existing role-authorized application lookup. Legacy applications without calibration show an empty explanation in the third tab. Notes, CV-only content, keyboard selection and responsive layout remain intact.

Remove the calibration result/count link from My Jobs; retain the existing application count and offer links. The prior results URL remains compatible but has no My Jobs navigation entry.

## Owners and visual mapping

Reuse ApplicationRecord/RecordSheet and Base UI Tabs. Both authorized role controllers supply the optional calibration snapshot. Reuse the existing submitted-answer renderer and raw-point fact treatment, distinct from scenario MatchScore. Scope score stacking and H4 question/three-tab mobile spacing in host CSS; no immutable kit, global token or scoring changes. Update FEATURES.md and the host record contract.

## Validation

Run ./scripts/verify and browser journeys with the documented installed-Chromium fallback if necessary. Verify labelled points beneath MatchScore, real zero versus missing, answer/CV/calibration contents and keyboard switching, note retention, candidate scoring omissions, own-company boundaries, saved snapshots and mobile layouts at 390/320px. Review the final diff and record outcomes below.

## Outcome

Implemented. Employer candidate-list cards stack CalibrationScore under the unchanged MatchScore. CalibrationScore reuses the existing raw-point fact style and submitted-snapshot calculation; actual zero and missing data remain distinct. ApplicationRecord now supplies Odpowiedź/CV/Kalibracja for both roles; the authorized controllers match the saved response by candidate/job/company, and only employer rendering includes scoring. The submitted-answer renderer supports H4 question headings under the panel's H3. Notes remain outside tabs. My Jobs now has its original application counts and offer links without the calibration-result/count action. FEATURES.md and the host record contract were updated; no scoring, storage, package or immutable kit changes were needed.

Validation and review:

- `./scripts/verify` passed formatting, kit integrity/six reference tests, ESLint, TypeScript, all 34 unit tests, packet validation and static build. Its default browser step still cannot launch missing Chromium revision 1243; no browser was installed.
- With the existing external Playwright configuration and installed Chromium 1223, the full 37-journey run passed 36 cases. One new assertion sampled tabs before navigation completed; replacing its immediate text snapshot with an auto-waiting text assertion fixed the test. Both affected calibration journeys then passed together (2/2), covering all 37 cases across the runs. This is local browser evidence, not a claim that the default missing-browser gate or CI passed.
- Tests cover point placement beneath MatchScore, no My Jobs count/action, all three tabs and CV isolation, weighted answers/open text, note retention across tab switches, reload, zero versus missing, edited-rubric snapshot retention, candidate scoring omission, company boundaries and End-key selection. New-record screenshots/geometry checks include 1280/950/601/600/390/320px; Axe reports no serious/critical violations for the inspected new tab.
- Inspected the actual user scenario in the live app: My Jobs shows its application counts; Candidates shows 9.2 calibration points beneath the saved MatchScore; the selected application's third tab shows the four saved questions/choices and their weighted contributions. Inspection changed navigation only, with no recruiting decision or submitted content change. Left the calibration tab open.
- Reviewed generated desktop candidate-list and mobile record captures in `artifacts/calibration-candidate-records/`. Raw points use the existing supporting-fact treatment; the three tab labels fit at 320px, and long questions/answers wrap inside the shared sheet.
- Separate diff review checked authorized snapshot matching, scoring omission for candidate views, legacy empty-state behavior, preserved independent note/CV controls and the restored My Jobs composition. `git diff --check` passed. Existing unrelated design-system findings remain outside this task.
