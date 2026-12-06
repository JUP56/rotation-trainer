# Cloudflare hosting

The built page (`dist/index.html`) is served by Cloudflare as static assets. Every pull request gets its own preview link
and `main` deploys to the real link. The page itself does not change, and the single-file build still works offline.
Plan and later steps (packs as separate files, Friends board and feedback on D1): see the project plan doc.

`wrangler.jsonc` names the project (`rotation-trainer`), points at `dist-host/` and has the `previews` block preview builds need.
`npm run build` makes both `dist/index.html` (single file) and `dist-host/` (the page plus one pack file per game, fetched when a spec is picked; step 2).
Wrangler is not a project dependency; Cloudflare's build runs it with `npx`.

## One-time setup (Jeff, about 10 minutes, free account)

1. Open the Cloudflare dashboard, then **Workers & Pages**, then **Create application**, then **Import a repository**
   (Workers Builds). Choose **GitHub**.
2. When asked, install the **Cloudflare Workers & Pages** GitHub app on the `JUP56/rotation-trainer` repository only.
   This works with a private repo.
3. Pick the repo and branch `main`. Project name: `rotation-trainer`.
4. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Leave the rest at the defaults.
5. After creating it, open the project, then **Settings** > **Builds** > **Previews Base** and turn on
   **Builds for Preview branches**. Leave the preview command at its default (`npx wrangler preview`).
6. The first build runs. The live address is shown on the project page (`rotation-trainer.<your-name>.workers.dev`).
7. Optional: connect the Cloudflare connector in Claude (Settings > Connectors > Cloudflare Developer Platform) so
   threads can check deploys.

## What you get
- A preview link on every PR (a Cloudflare bot comments it on the PR once previews are on).
- The live link updates when a PR is merged to `main`.

## If a build fails
Open the project, then **Deployments**, then the failed build to see its log, and paste the last lines into the thread.
The free plan has 3,000 build minutes a month; a build takes a couple of minutes.
