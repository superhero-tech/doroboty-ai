# Publishing the prototype on Netlify

The prototype is a static site for AIPH3 course participants (fewer than 100 people). It has no server, accounts or database. Each person's scenario lives only in their own browser. Publishing shares the code, not anyone's saved data.

- **Host:** Netlify free plan, connected to the GitHub repository. Settings come from [netlify.toml](../netlify.toml) (`npm run build`, publish `dist`, Node from `.nvmrc`).
- **Owner:** the participant who publishes the site. Problems are reported in the course channel.
- **Readiness report:** [production-readiness.html](production-readiness.html).

## Before publishing

1. `./scripts/verify` passes locally, or the GitHub Actions "Frontend quality" job is green for the commit you will publish.
2. The branch you publish (normally `main`) contains the reviewed change.

## First setup (once)

UI labels from the Netlify documentation, checked 2026-11-30:

1. In the Netlify team dashboard choose **Add new project** → **Import a Git repository** → GitHub, and authorize access to this repository.
2. Pick the repository and the `main` branch. Leave the build settings as detected; `netlify.toml` overrides them.
3. Confirm with **Publish**. Note the address Netlify assigns (for example `https://<name>.netlify.app`).

## Check right after each publication (about 3 minutes)

Open the published address in a private window and confirm:

1. The home page and `/#/oferty` load, and an offer opens from the list.
2. A deep link pasted into a new tab, for example `/#/oferty/ai-product-manager`, opens the same offer.
3. Choose Anna Kowalska, open an offer, send an application, reload: the application is still there.
4. Choose Karolina Wiśniewska, open the candidate, move it to "Pierwsza rozmowa odbyta", save the post-interview assessment and decide. Reload: the decision persists.
5. **Ustawienia** → export downloads a JSON file. A CV PDF opens.
6. The address uses `https://` and the browser shows no security warning.

If any step fails, roll back (below) and report it in the course channel.

## Roll back to the previous version

1. Ask participants to export their scenario in **Ustawienia** if they rely on it. A version older than the post-interview assessment (I1) drops saved assessments the next time it saves.
2. In Netlify open the project's **Deploys** tab, choose the last good deploy and click **Publish Deploy**. It is instant and does not rebuild.
3. Click **Lock to stop auto publishing** so the next push does not replace the rollback. Unlock after the fix is merged.
4. Repeat the post-publication check.

## When something breaks during the course

1. Someone reports in the course channel. The owner acknowledges it.
2. If the whole site is down or broken, roll back as above. Netlify's status page shows platform outages.
3. If one participant sees "Coś poszło nie tak", they can download a data copy, reload, or import/reset in **Ustawienia**. Their data is not deleted.
4. Fix the problem on a branch, run `./scripts/verify`, merge, unlock auto publishing and repeat the check.

## Known limitations

- Two tabs of the same browser overwrite each other's saves (FEATURES.md SYS-10). Use one tab.
- There is no remote error collection. Problems are known only when someone reports them.
