# Interna admin console · Cloudflare Pages

Static build of `interna-admin-Sprint3` from the **Interna** repo (`front-end-web` branch).

## Build locally

```bash
export INTERNA_REPO=/path/to/Interna   # on branch front-end-web
bash ../../tools/build-admin-console.sh
```

Output: `dist/` (gitignored). `functions/_middleware.js` proxies `/api/*` to
`https://interna-api-staging.onrender.com` so the SPA can ship with an empty
`VITE_API_BASE_URL` (no extra CORS entries).

## Deploy

1. Create a Cloudflare Pages project named **`interna-admin-demo`** (or change the name in `.github/workflows/deploy-admin-cloudflare.yml`).
2. In GitHub → **Interna-demo** → Settings → Secrets, add:
   - `CLOUDFLARE_API_TOKEN` (Account → Cloudflare Pages → Edit)
   - `CLOUDFLARE_ACCOUNT_ID`
   - `INTERNA_READ_TOKEN` — a classic PAT with **read** access to the private **Interna** repo (used only to check out `front-end-web` in CI)
3. Push to `main` or run **Deploy admin console to Cloudflare Pages** manually.

From this directory:

```bash
npx wrangler pages deploy dist --project-name=interna-admin-demo
```

Default URL: `https://interna-admin-demo.pages.dev/admin/login`

Update `docs/data/site.json` if the project name or custom domain changes.