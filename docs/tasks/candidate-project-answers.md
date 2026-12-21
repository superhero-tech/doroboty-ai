# Candidate project answers on the employer list

## Intent

Prepare the employer candidate list for prototype test E1 (Supersprint opportunity O01, idea A): a recruiter sees, before inviting anyone, what the candidate says they did themselves in their latest project. Model the answers as optional application data, seed synthetic sample applicants with answers, and present the accepted design direction (compact card from variant B with a contained answer block from variant A; no accent side bar; the block label is smaller than the candidate name).

Candidate-side questions after submission are out of scope for this task; the seeded answers stand in for them.

## Acceptance criteria

- Applications accept optional `projectAnswers` (origin, own work, impact, optional reflection) validated with the shared Zod schema. Existing saved and imported scenarios without answers remain valid without a version change or migration.
- The initial scenario contains four additional synthetic applicants for BrightLabs' AI Operations Specialist role (one vague answer set, one solo project, one application submitted before the questions existed) and answers on the existing Marek Nowak example. Sample applicants are not offered in the person picker.
- `/#/app/kandydaci` shows, for applications with answers: an answer count label next to the name, one contained block with the own-work answer, single-line origin and impact, and a link to the full answers. Applications without answers show an explicit missing-answers note and keep the scenario summary.
- `/#/app/kandydaci/:id` adds a Projekt tab after Odpowiedź and CV with all answers and a collapsed reflection; the list link opens this tab directly. Existing tab order and keyboard behavior are unchanged.
- UI copy is Polish; answers are labeled as the candidate's declaration, not verification.
- Update FEATURES.md, run ./scripts/verify and check desktop and mobile widths.

## Validation and review

- Added optional `projectAnswersSchema` on applications and an optional `sampleApplicant` person flag; no state version change. A unit test confirms a saved application without answers still parses and that blank answers are rejected.
- Seeded four synthetic applicants from `data/sample-applications.json` for BrightLabs' AI Operations Specialist (concrete, vague, solo and missing answers) and answers on the Marek example. The person picker hides sample applicants; Anna and Marek remain the selectable candidates.
- The list card renders the own-work answer in a contained block (1px ink contour, light pink surface, 14px sans label smaller than the candidate name), single-line origin/impact and a link to `?sekcja=projekt`. The record adds a Projekt tab after Answer/CV; existing tab order and keyboard tests are unchanged. Applies to the candidate's own record view as well.
- Updated the initial-count assertion in the duplicate-submission unit test to the seeded count; added one unit test and one Chromium journey.
- `./scripts/verify` passed under Node 24.22.3: formatting, design-system kit check, lint, types, 28 unit tests, participant packet, production build and 35 Chromium journeys. Inspected desktop (1440) and mobile (390) list and record screenshots; on mobile the answer-count label moves to its own line.

## Separate review

Reviewed the diff: new styles use host tokens (`--gui-edge-shadow`, `--gui-radius-s`, spacing tokens, `--gui-color-1-transparent` mixed with the surface) and no new dependencies. Existing saves do not receive the new sample applications until Settings → reset or import. The candidate-side question form after submission is not implemented. `git diff --check` passed. No commit, merge, deployment or human approval is claimed.
