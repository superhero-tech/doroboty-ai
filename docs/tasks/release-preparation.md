# Prepare the teaching prototype for release

## Acceptance

- Check locked runtime and tooling dependencies against current advisories. Verify the app with patched versions.
- Record only fixed diagnostic codes for application and browser persistence errors. Verify a controlled error using synthetic data.
- Write the release and incident procedure, measure the static artifact and rehearse a version switch on the same origin with an existing scenario.
- Record confirmed hosting, capacity and incident ownership in the readiness checklist when available.

## Verification

- The public npm advisory service reported zero runtime findings and 13 affected entries in the full tooling tree before the update. A lockfile-only update followed by a fresh full audit returned zero findings. Installed and verified the patched dependencies in a clean copy with lifecycle scripts disabled.
- Passed formatting, design system checks, lint, type checking, 34 unit tests, the baseline packet check, the production build and 39 browser scenarios. Browser tests used the installed Chromium revision 1223 through a temporary configuration. A synthetic storage error produced the fixed code in the browser console.
- On the same local origin and subpath, the older validated build read an application and calibration written by the new build and saved data without losing either. After switching back, the new build opened the same application. The local rehearsal disabled HTML caching. Verify revalidation on the selected host.
- Verified the participant source package and checksums for both static archives. Unpacked file sizes were 15.9 MB total and at most 1.51 MB per file.
