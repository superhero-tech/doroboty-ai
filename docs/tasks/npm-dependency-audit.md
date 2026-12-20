# npm dependency audit remediation

## Intent

Update the development dependencies flagged by npm audit.

## Acceptance criteria

- Run npm audit with development dependencies included and confirm zero reported vulnerabilities.
- Review the lockfile diff and run ./scripts/verify.

FEATURES.md was reviewed and required no update for these dependency changes.

## Validation

- npm audit with development dependencies included reported zero vulnerabilities.
- The lockfile resolves Vite 7.3.8, cross-spawn 7.1.2, the affected minimatch copies to 11.0.19, and affected semver copies to 6.3.2 and 7.8.6. Reviewed the manifest and lockfile diff.
- ./scripts/verify passed with a temporary Playwright Chromium installation, including 27 unit tests, the static build, and 34 browser tests.
