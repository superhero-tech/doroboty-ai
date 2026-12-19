# Release and recover the AIPH3 prototype

The planned Netlify site is a public AIPH3 training demo. Anyone with the URL can view the bundled data and PDFs. Use synthetic profiles, applications and CVs. These hosting steps apply to the static build, where each browser stores its own scenario for the site address. A host replacement at the same HTTPS address leaves browser storage in place. Transfer a scenario from a different domain, protocol, port or local SQLite instance with the JSON export and import.

## Before the first hosted release

Record the hosting project, expected public traffic, final HTTPS address, expected participants per session, monthly budget, and who can deploy, restore and contact the course group. Agree the availability check, its test alert recipient and how to see host request errors.

Publish only the verified `dist/` directory. Archive it with a SHA-256 checksum and the source revision used to build it. Keep a second copy of the last verified artifact where the release owner can retrieve it. On a first launch the initial fallback is the local course package until a prior hosted version exists.

Netlify is the selected host. For the current static prototype use Node 24, `npm run build` and publish only `dist`. Confirm the project, deployment branch, plan and HTTPS URL. Check the published files for sensitive information before uploading. Verify anonymous access in a fresh browser, including sample PDFs. Only authorized maintainers may manage deployments. Persona selection is a simulation. [Project visibility](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/) The local SQLite plugin and backups do not run in this build. [Vite on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)

After publication, verify the expected artifact and HTTPS. On synthetic data, publish a job, apply, open the employer record and change the recruitment stage. Reload to confirm persistence, open a sample PDF and check the health alert reaches its recipient. If any of these checks fail, keep the course invitation on hold and use the recovery steps below.

Configure the entry HTML to revalidate so a normal reload can pick up a release change. Filenames for built JS and CSS carry content hashes. Verify the loaded JS filename after publishing and after a rollback on the selected host.

## Capacity and costs

Measure the initial page and main scenario in the browser's Network panel with caching disabled. Use the measured transfer per participant times the number of participants and cold loads per participant. Compare monthly traffic, peak loads in a course session and the largest file against the selected plan. Use the total size of `dist/` as a conservative estimate for one complete copy of the static files. Confirm what the host does near its limits and who receives any notification. No server or AI usage is part of this estimate.

The verified release candidate contains 35 static files, about 15.9 MB in total. The largest is 1.51 MB. As an example, two full downloads for each of 50 participants would be about 1.59 GB before compression and caching. The actual participant count and budget still need confirmation. Check the actual Netlify plan and account usage before release.

## Incident response

Urszula is responsible for responding to incidents. The official reporting channel is [pomoc@doroboty.ai](mailto:pomoc@doroboty.ai). Ask reporters for the affected step, time and symptoms. Do not request personal data, CVs or scenario exports.

Urszula acknowledges the report, checks the impact using the steps below, coordinates recovery and informs affected participants when service is restored. Record the outcome and the release tested.

In the Netlify project, verify that Urszula can inspect logs, deploy a fix and restore a previous release. Confirm mailbox delivery and monitoring alerts separately.

## Triage and restore

1. Open the course URL in a fresh browser context with a synthetic persona. Check the homepage, an offer and the save/reload flow. If the homepage fails or a hashed asset is missing, check the host's current release, HTTP status and artifact files. If only one participant's save fails, ask them to export from **Ustawienia** and retry in a fresh browser context before changing the deployment.
2. Record the time, release identifier, browser version, affected step and any `[doRoboty.ai]` diagnostic code. Production render failures emit `render.failed` or `render.recovered`. Storage reports `storage.read_failed` or `storage.write_failed`. Each message is a fixed code in the browser console. Use only that line when reporting an error. Scenario exports and raw browser console output may contain application text.
3. If the release fails, pause automatic publishing if enabled. In Netlify, open the previous successful compatible deploy and choose Publish Deploy. Verify the same URL, saved data and main flow before notifying participants. Resume automatic publishing only after fixing the cause. [Netlify rollback](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/)
4. Before permitting edits after a downgrade, test a synthetic scenario written by the newer build against the older build. Check a saved application, calibration answers and a new write. If the older version drops fields or rejects the save, keep affected participants out of that version until a compatible build is available. If necessary, ask participants to export in the newer version first. Avoid resetting browser storage during incident triage.

The local check covers browser error codes, release files and browser data. Verify access to provider logs and receipt of a test alert separately on the chosen host.

## Local recovery

See [the Polish recovery guide](ODZYSKIWANIE.md) for daily SQLite scenario backups, manual recovery and health checks. Test hosted recovery and participant communication separately.
