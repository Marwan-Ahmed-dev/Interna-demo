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
| Admin console | A guided tour of the React + Vite admin console (`front-end-web`), captured from the console running against the backend with the synthetic DEMO seed. |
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
  img/                admin tour captures, Figma exports, app screenshots
  fonts/              Inter and Cairo (subsets, SIL Open Font License)
  app/                Flutter web build of the mobile app
  downloads/          Android APK (arm64) and its QR code
tools/
  flutter-web-demo.patch   the two demo-only changes applied before building
```

## Rebuilding the mobile app

The web build and the APK are made from `front-end-flutter` with two small
demo-only changes (`tools/flutter-web-demo.patch`):

1. The CV picker uses the file name on the web, because browsers do not expose
   file paths.
2. In mock mode, signing in with an address that starts with `hr` opens the HR
   area.

```bash
git apply /path/to/Interna-demo/tools/flutter-web-demo.patch
flutter build web --release --base-href /Interna-demo/app/ \
  --dart-define=ENV=local --dart-define=USE_MOCK_API=true --no-web-resources-cdn
flutter build apk --release --split-per-abi --target-platform android-arm64 \
  --dart-define=ENV=local --dart-define=USE_MOCK_API=true
```

Copy `build/web` to `docs/app/` and the APK to
`docs/downloads/interna-android-arm64.apk`.

## Hosting

GitHub Pages serves `docs/` from the `main` branch. There is no workflow and no
build step.
