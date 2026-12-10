# FORGE HOUSE — Production Deployment & Operations Guide

## 1. Project Overview

**FORGE HOUSE** is a multi-page athletic club & gym management web application built with React, Vite, Tailwind CSS v4, React Router, GSAP ScrollTrigger, Motion, Recharts, and `vite-plugin-pwa`.

It supports two runtime modes controlled through environment variables:
- **Mode A — Seed Data Enabled (`VITE_ENABLE_SEED_DATA=true`)**: Loads predefined sample club records (members, trainers, workouts, diet plans, schedules, events, equipment, payments, and attendance) with local browser state persistence via `localStorage`. Ideal for immediate Vercel preview/demo deployments with no backend required.
- **Mode B — Backend API Mode (`VITE_ENABLE_SEED_DATA=false`)**: Loads and submits live data through the centralized REST client (`src/services/apiClient.js`) pointing to `VITE_API_BASE_URL`, rendering loading, empty, error, and session-expiration states without fabricating mock records.

---

## 2. Technology Stack & Detected Versions

| Layer | Package / Tool | Version |
|---|---|---|
| Runtime | Node.js | `>= 20.0.0` (verified on `v26.14.0`) |
| Package Manager | npm | `11.2.1.3` (`package-lock.json`) |
| UI Framework | `react` / `react-dom` | `^19.3.1` |
| Bundler | `vite` | `^8.4.1` |
| React Vite Plugin | `@vitejs/plugin-react` | `^6.3.1` |
| Styling | `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` |
| Routing | `react-router-dom` | `^7.18.7` |
| Scroll & 3D Carousel | `gsap` | `^3.15.1` |
| UI Animations | `motion` | `^15.0.1` |
| Icons | `lucide-react` | `^1.88.0` |
| Charts | `recharts` | `^3.11.3` |
| PWA / Offline Cache | `vite-plugin-pwa` | `^2.0.0` |

---

## 3. System Requirements

- **Node.js**: `20.x` LTS or newer (`>= 20.0.0`)
- **npm**: `10.x` or newer
- **Git**: Any modern version (`2.30+`)
- **Accounts**: GitHub account and Vercel account (Hobby/Free or Pro)

---

## 4. Project Folder Structure

```text
forge-house/
├── .env.example                 # Safe public environment template
├── .gitignore                   # Excludes node_modules, dist, .env*, editor files
├── deployment.md                # This deployment & operations guide
├── index.html                   # SPA entry HTML & Google Fonts
├── package.json                 # Dependencies, engines, and npm scripts
├── package-lock.json            # Deterministic npm lockfile
├── vercel.json                  # Vercel SPA rewrite & PWA cache headers
├── vite.config.js               # Vite + Tailwind v4 + PWA configuration
├── public/
│   ├── favicon.svg
│   ├── pwa-icon.svg
│   ├── images/                  # Local club, trainer, nutrition & facility photos
│   └── videos/                  # Hero background video
├── tests/
│   └── app.test.js              # Automated Node test suite (routes, env, API client, assets)
└── src/
    ├── App.jsx                  # Route definitions wrapped in ErrorBoundary & Suspense
    ├── index.css                # Tailwind v4 theme variables & base styles
    ├── main.jsx                 # React root mount with ForgeProvider
    ├── config/
    │   ├── api.js               # Centralized API_CONFIG, API_ENDPOINTS & buildApiUrl
    │   └── env.js               # Typed env parser (IS_SEED_MODE, ENV_CONFIG)
    ├── services/
    │   ├── apiClient.js         # Fetch client (timeouts, auth header, JSON/FormData, 401/CORS)
    │   ├── authService.js       # Auth endpoints (login, register, logout)
    │   ├── gymService.js        # Club snapshot & mutation service (seed vs API switch)
    │   ├── seedService.js       # Isolated sample/seed snapshot & demo staff accounts
    │   └── index.js
    ├── context/
    │   └── ForgeContext.jsx     # Global state store supporting Seed Mode & API Mode
    ├── data/
    │   ├── gymData.js           # Relational seed dataset
    │   ├── zones.js             # Hero 4-zone carousel dataset
    │   └── index.js
    ├── hooks/
    │   ├── useCachedData.js     # Safe localStorage + memory fallback hook
    │   ├── useScrollScene.js    # GSAP ScrollTrigger controller for hero runner + carousel
    │   └── index.js
    ├── layouts/
    │   └── MainLayout.jsx       # Sticky Navbar, ApiStatusBanner, PageNavStrip, Footer
    ├── components/              # Reusable UI components, ErrorBoundary, StateFeedback, DepthCarousel
    ├── pages/                   # 15 routed page components + 404 NotFoundPage
    └── utils/                   # Routes, INR/date formatters, safe CSV/ICS/HTML export
```

---

## 5. Installation Instructions

*(Skip `git clone` if you already have the project open locally in `forge-house/`.)*

```bash
git clone https://github.com/atharvaa2530/gym-management-frontend.git
cd gym-management-frontend
npm install
```

Verify the installation with tests and a local production build:

```bash
npm test
npm run build
```

> **Windows PowerShell Note**: If PowerShell blocks `npm` script execution (`PSSecurityException`), use `npm.cmd` (e.g., `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run build`, `npm.cmd test`).

---

## 6. Local Development Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173/` in your browser.

---

## 7. Environment Variables Explanation

All browser-accessible Vite variables **must** start with `VITE_`. Never place database passwords, private API secrets, JWT signing keys, or admin credentials in frontend `.env` files.

| Variable | Default | Purpose |
|---|---|---|
| `VITE_APP_NAME` | `FORGE HOUSE` | Application display name |
| `VITE_ENABLE_SEED_DATA` | `true` | `true` enables local seed data; `false` switches to live backend API calls |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Base URL of your backend REST API (no trailing slash needed) |
| `VITE_API_TIMEOUT_MS` | `10000` | Request timeout in milliseconds (`AbortController`) |

---

## 8. Seed Data Enable / Disable Instructions

### Mode A — Enable Seed Data (Demo / Frontend-Only Mode)
In `.env` (or Vercel Environment Variables):
```env
VITE_ENABLE_SEED_DATA=true
```
- Loads predefined sample data from `src/data/gymData.js` via `src/services/seedService.js`.
- Persists local edits in browser `localStorage` without needing a backend server.

### Mode B — Disable Seed Data (Live Backend API Mode)
In `.env` (or Vercel Environment Variables):
```env
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=https://api.your-domain.com/api
```
- **Zero fake records** are loaded into application state (`EMPTY_CLUB_SNAPSHOT`).
- Data is fetched via `gymService.fetchClubSnapshot()` -> `GET {VITE_API_BASE_URL}/club/snapshot`.
- If the backend returns empty arrays, clean empty states are shown.
- If the backend is unreachable or CORS rejects the request, a clear `Backend Unavailable` banner with a **Retry** button appears without crashing the app.
- If an API request returns HTTP `401`, the session token is cleared and a sign-in prompt appears.

> **Important**: Vite bakes `VITE_*` variables into the bundle at **build time**. After changing environment variables locally, restart `npm run dev`. After changing them in Vercel, trigger a redeploy.

---

## 9. API Backend Configuration

All endpoint paths live in `src/config/api.js` (`API_ENDPOINTS`). No component contains hardcoded backend URLs.

Key endpoints expected when `VITE_ENABLE_SEED_DATA=false`:
- `GET /club/snapshot` — Returns `{ members, trainers, membershipPlans, equipment, memberMemberships, workoutPlans, dietPlans, membersDiets, trainerSchedule, events, payments, attendance, memberWorkouts, activities, staffAccounts }`
- `POST /auth/login`, `POST /auth/register/member`, `POST /auth/register/staff`, `POST /auth/logout`
- `POST /members`, `POST /payments`, `POST /events/:eventId/register`, `POST /attendance`, `POST /members-diets`

All requests use `src/services/apiClient.js`, which handles:
- Configurable timeout (`VITE_API_TIMEOUT_MS`)
- `Authorization: Bearer <token>` header injection (when a token is set via `setAuthToken`)
- JSON and `multipart/form-data` (`FormData`) bodies
- Centralized `ApiError` normalization for HTTP errors, timeouts, offline errors, CORS errors, and `401` expiration

---

## 10. Production Build Instructions

Build and preview the production bundle locally exactly as Vercel will build it:

```bash
npm run build
npm run preview
```

- Build output directory: `dist/`
- Source maps: disabled (`build.sourcemap: false` in `vite.config.js`)
- PWA assets (`sw.js`, `manifest.webmanifest`) are generated automatically inside `dist/`

---

## 11. Vercel Account Setup

1. Go to [https://vercel.com/signup](https://vercel.com/signup).
2. Sign up or log in using **Continue with GitHub** so Vercel can access your repositories directly.

---

## 12. GitHub Repository Setup

1. Verify `.gitignore` excludes `.env`, `.env.*` (except `!.env.example`), `node_modules/`, and `dist/`.
2. Create a new empty repository on GitHub (e.g., `forge-house`) **without** initializing a duplicate README or license if pushing an existing repo.

---

## 13. Pushing the Project to GitHub

Check your repository status and ensure no `.env` file is tracked:

```bash
git status
```

If this is a fresh repository or you haven't added a remote yet:

```bash
git init
git branch -M main
git add .
git commit -m "Prepare FORGE HOUSE frontend for Vercel deployment"
git remote add origin https://github.com/<your-username>/forge-house.git
git push -u origin main
```

If `origin` is already configured:

```bash
git add .
git commit -m "Production-ready Forge House frontend with Vercel config and seed/API architecture"
git push origin main
```

---

## 14. Connecting GitHub with Vercel

1. Log in to the Vercel Dashboard and click **Add New... → Project**.
2. Select **Import Git Repository** and authorize GitHub access if prompted.
3. Choose your `forge-house` repository and click **Import**.

---

## 15. Configuring Vercel Project Settings

Vercel auto-detects Vite, and `vercel.json` locks the configuration cleanly:

- **Framework Preset**: `Vite`
- **Root Directory**: `./`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`
- **Node.js Version**: `20.x` or `22.x` (Project Settings → General → Node.js Version)

---

## 16. Configuring Production Environment Variables

In the Vercel import screen (or **Project Settings → Environment Variables**), add:

| Name | Value (Frontend Demo) | Value (With Live Backend) | Environments |
|---|---|---|---|
| `VITE_APP_NAME` | `FORGE HOUSE` | `FORGE HOUSE` | Production, Preview |
| `VITE_ENABLE_SEED_DATA` | `true` | `false` | Production, Preview |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | `https://your-backend-domain.com/api` | Production, Preview |
| `VITE_API_TIMEOUT_MS` | `10000` | `10000` | Production, Preview |

---

## 17. Deploying the Project

1. Click **Deploy** in Vercel.
2. Wait ~30–60 seconds for `npm install` and `npm run build` to finish.
3. Once complete, Vercel provides your live production URL (e.g., `https://forge-house.vercel.app`).

---

## 18. Testing the Deployed Application

After deployment opens on `https://<your-app>.vercel.app`:
1. **Home Hero**: Scroll down to verify the 4-checkpoint runner curve and depth-stacked carousel animate cleanly and release into the rest of the landing page.
2. **Direct URL & Refresh Check**: Navigate directly to nested routes and press **F5 / Refresh**:
   - `/programs`
   - `/trainers` and `/trainers/1`
   - `/membership`
   - `/schedule`
   - `/events` and `/events/1`
   - `/facilities`
   - `/find-my-path`
   - `/join`
   - `/auth`
   - `/payments`
   - `/member`
   - `/admin`
3. **404 Page Check**: Visit `/non-existent-route` and verify the custom `404 // ROUTE NOT FOUND` page renders with working **Return to Homepage** and **Go Back** buttons.
4. **Responsive Check**: Test at desktop (`1440px`), tablet (`768px`), and mobile (`390px`) widths.
5. **Console Check**: Open Browser DevTools (`F12` → Console & Network) and confirm zero uncaught errors and zero `404` media requests.

---

## 19. Custom Domain Configuration

1. Open your project in Vercel → **Settings → Domains**.
2. Enter your custom domain (e.g., `app.forgehouse.club`) and click **Add**.
3. Add the DNS records shown by Vercel (`A` record for apex domain or `CNAME` to `cname.vercel-dns.com` for subdomains) at your DNS provider.
4. Vercel automatically provisions and renews SSL/TLS certificates via Let's Encrypt.

---

## 20. Troubleshooting Common Deployment Errors

| Symptom | Cause | Fix |
|---|---|---|
| **404 on browser refresh at `/programs` or `/trainers/1`** | Missing SPA fallback rewrite | Verify `vercel.json` is committed in the repo root with the rewrite to `/index.html`. |
| **Blank page or stale assets after redeploy** | Cached PWA service worker (`sw.js`) | `vercel.json` sets `Cache-Control: public, max-age=0, must-revalidate` on `/sw.js`. Hard-reload once (`Ctrl+Shift+R`) or unregister old SW in DevTools → Application. |
| **Old `VITE_*` values still active after editing Vercel Env Vars** | Vite embeds `VITE_*` at build time | Trigger a new deployment (**Deployments → ... → Redeploy**) without build cache. |
| **CORS errors when `VITE_ENABLE_SEED_DATA=false`** | Backend lacks your Vercel origin in `Access-Control-Allow-Origin` | Configure your backend CORS middleware to allow `https://<your-app>.vercel.app` (and custom domain). |
| **Node version error during build** | Old Node selected in Vercel | Set Node.js version to `20.x` or `22.x` in Vercel Project Settings. |

---

## 21. How to Update the Project After Deployment

1. Pull latest changes (if working with a team): `git pull origin main`
2. Make edits locally and test:
   ```bash
   npm test
   npm run build
   ```
3. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update frontend functionality"
   git push origin main
   ```

---

## 22. How to Redeploy New Changes

- **Automatic Production Deploys**: Pushing to `main` automatically triggers a new Vercel production build and deployment.
- **Preview Deploys**: Pushing to any feature branch (e.g., `git checkout -b feat/new-page && git push origin feat/new-page`) automatically creates an isolated Vercel Preview URL on Pull Requests without affecting production.
- **Manual Redeploy**: In Vercel Dashboard → **Deployments**, click `...` on any deployment → **Redeploy**.

---

## 23. How to Configure a Future Backend

1. Deploy your backend API (Express, Fastify, NestJS, Django, FastAPI, etc.) over HTTPS.
2. Ensure CORS allows your Vercel domain and custom domain, and enable `Authorization` headers.
3. Update `src/config/api.js` (`API_ENDPOINTS`) if your backend uses different route paths.
4. In Vercel **Project Settings → Environment Variables**, set:
   - `VITE_ENABLE_SEED_DATA=false`
   - `VITE_API_BASE_URL=https://api.your-domain.com/api`
5. Redeploy the Vercel project so the updated build-time environment variables take effect.

---

## 24. Rollback Instructions

1. Open Vercel Dashboard → **Deployments**.
2. Locate the previous healthy Production deployment.
3. Click the `...` menu → **Promote to Production**.
4. Traffic immediately switches back to the previous immutable build in seconds.

*(Alternatively, revert in Git with `git revert <bad-commit-sha> && git push origin main`.)*

---

## 25. Production Maintenance Checklist

- [ ] Verify `VITE_ENABLE_SEED_DATA` and `VITE_API_BASE_URL` match the target environment.
- [ ] Run `npm test` and `npm run build` before every push to `main`.
- [ ] Run `npm audit` periodically and upgrade dependencies safely when compatible with Vite 8 & React 19.
- [ ] Confirm `.env` files are never committed (`git status` / `.gitignore`).
- [ ] Monitor Vercel Build Logs and Browser Console errors after major dependency or route updates.
- [ ] Check backend CORS and SSL certificate validity once `VITE_ENABLE_SEED_DATA=false` is enabled.
