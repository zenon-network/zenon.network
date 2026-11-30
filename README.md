# zenon.network

Official website for **Zenon — Network of Momentum (NoM)**, built as a fast, zero-runtime-bloat static site with **Astro + Tailwind CSS v4 + Preact islands**.

## Local Development & Builds

```bash
npm ci
npm run fetch:github   # Optional: refresh src/data/github-snapshot.json
npm run dev            # http://localhost:4321
npm run check          # TypeScript + Astro diagnostics
npm run build          # Static production output in ./dist/
```

Fork subpath build example:

```bash
SITE_URL=https://<owner>.github.io BASE_PATH=/zenon.network npm run build
```

## GitHub Pages Deployment Cutover & Rollback

Because the site is compiled into `./dist/` by GitHub Actions (`.github/workflows/deploy.yml`) and there is no root `index.html`, the upstream repository **must** switch its GitHub Pages source before merging to `master`.

### Cutover Steps (Upstream `zenon-network/zenon.network`)

1. Open **Settings → Pages → Build and deployment → Source** and switch from **Deploy from a branch** to **GitHub Actions**.
2. Merge the PR into `master` (recommended: **Squash and merge**).
3. Wait for the **Deploy zenon.network to GitHub Pages** workflow on `master` to finish cleanly.
4. Verify live production routes return `HTTP 200` and render cleanly:
   - `https://zenon.network/`
   - `https://zenon.network/architecture/`
   - `https://zenon.network/btc-zeno/`
   - `https://zenon.network/economy/`
   - `https://zenon.network/syrius/`
   - `https://zenon.network/roadmap/`
   - `https://zenon.network/build/`
   - `https://zenon.network/ecosystem/`
   - `https://zenon.network/llms.txt`
   - Legacy hash redirects (`/#downloads`, `/#earn`, `/#exchange`, `/#build`, `/#protocol`, `/#timeline`).

### Rollback Steps

If anything unexpected occurs after cutover:

- **Option A (Fastest — via GitHub UI):** Revert the merge commit on `master`, then switch **Settings → Pages → Source** back to **Deploy from a branch (`master` / root)**. GitHub Pages will immediately serve the previous root `index.html`.
- **Option B (Stay on Actions):** Revert the merge commit on `master` or push a hotfix commit to `master` to trigger a clean rebuild.

### Automated Snapshot Refresh

`.github/workflows/deploy.yml` runs on pushes to `master`, manual `workflow_dispatch`, and a **daily** cron (`0 6 * * *` UTC) to refresh `src/data/github-snapshot.json`.

Forks that host previews on a custom domain can optionally set the repository Actions variable `PAGES_SITE_URL` (for example `https://example.com`); otherwise fork builds default to `https://<owner>.github.io/<repo>`.

## Ecosystem, SDK & Repository Curation Criteria

`zenon.network` links to both official `zenon-network/*` repositories and independent community-built tools. To keep inclusion transparent and reviewable by maintainers:

1. **Official vs. Community Attribution:** Software published under `zenon-network/*` (such as `go-zenon` and Syrius Desktop) is labeled as official. Community-built wallets, bridges, atomic-swap clients, and prototypes are explicitly labeled **Community · Unaudited** wherever user funds or signing keys are involved.
2. **Minimum Inclusion Bar (Ecosystem Directory & GitHub Pulse):**
   - Publicly inspectable source repository (or established mainnet infrastructure/exchange venue).
   - Actively maintained or directly relevant to current Network of Momentum mainnet, Zeno L2, or Bitcoin interoperability specs.
   - Live links checked before merge; dead or abandoned links should be removed or marked archived via PR.
3. **SDK Selection (`/build/`):**
   - Links prioritize actively maintained SDKs with published registry packages (`znn_sdk_dart` on pub.dev, `znn-typescript-sdk` on npm, `znn-sdk-go` Go module, `Zenon.Sdk` on NuGet, `znn-sdk-rust` alpha on crates.io). Maintainers can adjust the featured SDK list in `src/data/links.ts` and `src/data/sdk-snippets.ts`.
4. **Public Activity Feed Moderation (`scripts/fetch-github.mjs`):**
   - Only **commits**, **merged pull requests**, and **published releases** are included in the public activity stream. Unmerged open PR titles from external authors are intentionally excluded.

## Security

- Vulnerability disclosure policy: [Zenon Security Policy](https://github.com/zenon-network/go-zenon/security/policy)
- RFC 9116 security contact: `public/.well-known/security.txt` (served at `/.well-known/security.txt`)
- Content Security Policy: enforced via Astro 7's native build-time `security.csp` in `astro.config.mjs` (auto-hashed scripts/styles, strict `connect-src` limited to self and verified public Zenon RPC nodes, and `strict-origin-when-cross-origin` referrer policy).
