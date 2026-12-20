# Cloudflare deployment

Build with Node 22+ using npm run build. The output root is dist/, with links prefixed /skills/. wrangler.toml targets runlumi.app/skills and /skills/* and uses Workers static assets base_path. Use a Wrangler release supporting assets.base_path; check https://developers.cloudflare.com/workers/static-assets/ for current configuration requirements before deploying.

An authorized RunLumi Cloudflare maintainer must verify that the runlumi.app zone and routes are available, and that root routing does not conflict. Main-branch changes deploy through `.github/workflows/deploy-site.yml` after validation; the workflow uses Wrangler 4.176.0, which passed a local base-path dry run. GitHub Actions supplies the token and account ID as secrets. Deploy only after validation and review:

```sh
npm test
npm run build
npx --yes wrangler@4.176.0 deploy
```

The main-branch deployment workflow pins Wrangler 4.176.0; a local dry run with that release accepted the `/skills` asset base path. It deploys only after validation and uses Cloudflare credentials from GitHub Actions secrets. Never store credentials in the repository. Set GITHUB_SHA to the deployed commit when building outside GitHub Actions.

After deploy, verify /skills redirects or resolves to /skills/, skill pages and assets load, unknown URLs return 404, canonical tags match HTTPS URLs, /skills/sitemap.xml and /skills/catalog.json are valid, and no duplicate workers.dev hostname is indexed. Add the section sitemap to the root sitemap index. Root website owns robots.txt. Shared domain origin does not isolate storage or privileges; never store secrets in the catalog.

## Read-only post-deployment gate

After an authorized deployment, run `npm run check:deployment -- https://runlumi.app/skills/ <full-deployed-commit-sha>`. The checker verifies the exact path, canonical homepage and skill pages, CSS and JSON media types, CSP, 404, sitemap, manifest identity, deployed revision and every hosted artifact hash. It does not change DNS, deploy, install skills or execute submitted code. CI exercises the same checker against the local preview; that is not a production verification. Check root sitemap indexing and alternate hostname behavior separately. The production checker intentionally fails without an expected commit SHA.
