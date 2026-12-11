# Interna · project demo

**Live site:** https://marwan-ahmed-dev.github.io/Interna-demo/

One page that shows the Interna graduation project: a university internship
platform where students apply with a private, scanned CV, companies are verified
by the university before they can post, and administrators handle verification,
reports and the audit trail.

## What is on the page

| Section | What it is |
| --- | --- |
| Try it as… | Entry points for the Student, HR and Admin roles. |
| Mobile app | The Flutter app (`front-end-flutter`) compiled for the web and shown in a phone frame. It runs on the app's built-in mock data, so it needs no server. An Android APK of the same build can be downloaded with a QR code. |
| Admin console | Live React admin (`interna-admin-Sprint3` on Cloudflare Pages, staging API) plus an on-page screenshot tour. |
| Design | The clickable Figma prototype (Student, Company/HR, Admin, Student web), embedded from https://www.figma.com/design/q8b5sx9TlF0b1NStb7tAPx/Interna, and the latest screens. |
| Timeline | Sprints, tasks per person (Notion) and commits / pull requests per GitHub handle. |
| Architecture | Diagram of the apps, the FastAPI backend and PostgreSQL 16, with links to the API docs and the source. |

All accounts, companies and people that appear in the demo are synthetic test
data. No passwords, tokens or environment values are stored in this repository.

## Layout

```
docs/                 GitHub Pages root (Settings → Pages → main, /docs)
  index.html          the page
  css/ js/            styles and page logic (no build step, no dependencies)
  data/timeline.json  sprint, task, commit and pull request data
  data/site.json      fallback if Cloudflare project-links.json is unreachable
  img/                admin tour captures, Figma exports, app screenshots
  fonts/              Inter and Cairo (subsets, SIL Open Font License)
  app/                Flutter web build of the mobile app
  downloads/          Android APK (arm64) and its QR code
deploy/
  admin-console/      Cloudflare Pages bundle (functions + built `dist/`)
tools/
  build-flutter-web-demo.sh   build Flutter web into docs/app/
  build-admin-console.sh      build admin into deploy/admin-console/dist/
  apply_flutter_demo_patch.py   demo-only mock HR login (applied at build time)
  flutter-web-demo.patch        legacy reference (use the Python script instead)
```

## Rebuilding the mobile app

From this repo (needs Flutter and a clone of **Interna** on `front-end-flutter`):

```bash
bash tools/build-flutter-web-demo.sh
```

The script applies `tools/flutter-web-demo.patch` (mock sign-in with an email
starting with `hr` opens the HR role on the demo site only), then builds with
`USE_MOCK_API=true`.

For an APK, run the same defines on `front-end-flutter` and copy the arm64 APK
to `docs/downloads/interna-android-arm64.apk`.

## Admin console on Cloudflare

```bash
bash tools/build-admin-console.sh   # needs Interna on front-end-web
```

GitHub Actions (`.github/workflows/deploy-admin-cloudflare.yml`) builds from the
private **Interna** repo and deploys when `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` are set. See `deploy/admin-console/README.md`.

**Canonical URLs** are edited in the **Interna** repo:
`docs/public-sites.json` (shown inside the admin console and published as
`https://interna-admin-demo.pages.dev/project-links.json`).

## Hosting

GitHub Pages serves `docs/` from the `main` branch (landing + Flutter web).
The admin SPA is on Cloudflare Pages; the workflow deploys it on push when secrets
are configured.
