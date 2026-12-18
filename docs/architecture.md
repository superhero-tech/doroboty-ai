# Architecture

One React/TypeScript application is built by Vite into static files. HashRouter renders routes under /#/ so hosting needs no route rewrites. The running app uses local CSS tokens, fonts and Base UI primitives. New and changed UI follows the accepted Poster People [design system](design-system/README.md). Local development adds a Vite middleware for SQLite on loopback.

## Data flow

JSON marketplace/person fixtures → initialState → PrototypeProvider → feature views. Local operations go through transition with shared Zod schemas and explicit role, ownership and transition checks for coherent simulation. All roles share the local scenario, and these checks provide no confidentiality.

Candidate source notes, generated draft and approved application are distinct fields. Submission snapshots CV, candidate name, job title, scenario score and summary. Employer stage events are appended, with private-in-the-UI notes. Profile/job edits do not rewrite submitted records.

Settings validate JSON imports for supported versions, unique IDs, references and stage history. They can download an unreadable browser save, import a valid file or explicitly reset. Failed persistence leaves ordinary edits in memory and offers export. Saved snapshots and imports are capped at 2 MB. CV files remain fixtures.

## Features

src/features/prototype owns model/storage/state and page compositions. src/features/jobs retains reusable presentation/filter/description logic; src/components/ui owns Base UI controls. Keep changes small.

- **Local development** uses `.doroboty/scenario.sqlite` and the loopback /api/local-scenario endpoint. One row holds the validated versioned scenario and a revision. The first valid browser save can fill an empty row without removing its original copy. SQLite writes compare the expected revision in the same statement that updates the row. Another browser on this host sees the shared scenario on reload.
- **Static build and browser mode** use origin-specific localStorage. Writes use an exclusive Web Lock and compare the last known save. Without Web Locks edits remain in memory and can be exported. A hash link opens records available in the receiving browser.
- **Conflicts** keep ordinary changes available for export and leave the newer stored scenario intact. A stale tab must reload before it can import or reset.

## Evidence and distribution

The baseline historical CSV and JSON are separate from interactive state. Future evidence must arrive in a separately reviewed package. package:participant copies only explicit allowed files/directories, including the complete docs/design-system guide/kit, and omits docs/source, historical task notes, agent run history and .git. A packet verifier checks the baseline data; packaging also verifies a pristine file/hash manifest. Ordinary checks permit participants to edit code and generate build/test output without invalidating a distribution fingerprint. Instructor repository history is never participant-safe.

## Checks

npm run check and ./scripts/verify run formatting, design system checks, lint, types, units, build and Playwright against the static preview. Playwright checks external requests, complete workflows, error recovery, keyboard controls and mobile layout. The SQLite unit check uses an isolated temporary database. The regular dev command starts only the Vite process, which opens SQLite in-process.
