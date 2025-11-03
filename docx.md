EVzone Seller Platform — Project Guide (Plug & Play) 

==================================================== 

 

Audience 

-------- 

Product, Engineering, QA, and Operations teams working on the EVzone Seller app. 

 

Tech Stack 

---------- 

- **React 18** (Create React App) 

- **MUI v5** for components and theming 

- **Tailwind CSS** for utility-first layout 

- **React Router v6** with lazy routes 

- **JavaScript** only (no TypeScript), ESLint + Prettier 

- Optional: MSW/mock mode, Docker, GitHub Actions CI 

 

High‑Level Lifecycle (User Flow) 

-------------------------------- 

1. **Landing** (public marketing pages) → folder: `src/landing/*` 

2. **Auth** (Sign in / Register / Passwordless / 2FA / Passkeys) → folder: `src/features/msc/auth/*` 

3. **Onboarding** (two tracks): 

   - **Seller Onboarding** → folder: `src/features/msc/onboarding-seller/*` 

   - **Service Provider Onboarding** → folder: `src/features/provider/onboarding/*` 

4. **Document Submission & Review** → submitted docs are routed to **Market Panel / Admin** for approval 

5. **Shell + Dashboard (role‑aware)** → once approved, the user sees the **App Shell** and a **Dashboard** tailored to their role: 

   - **Seller Dashboard** (catalog, orders, promos, live sessions, payouts, etc.) 

   - **Provider Dashboard** (services, quotes, jobs, invoices, payouts, etc.) 

 

Role‑Aware Shell & Dashboard 

---------------------------- 

- The **App Shell** (frame + topbar + sidebar) and **Dashboard** are **role‑aware**. 

- Navigation, shortcuts, summary cards, and actions change depending on whether the session role is `seller` or `provider`. 

- Dedicated Desks (e.g., HealthMart, FaithMart, EduMart) are **channel‑gated**: 

  - They render only if at least one relevant channel is enabled in `channels_enabled_v1`. 

  - Clean UI when a seller hasn’t joined desks yet. 

 

Folder & Module Map (conventions) 

--------------------------------- 

- `src/landing/` — public/SEO landing pages 

- `src/features/msc/auth/` — Auth Pro (signin, register, passwordless, passkeys, 2FA) 

- `src/features/msc/onboarding-seller/` — Seller onboarding flow (steps, documents, payout methods) 

- `src/features/provider/onboarding/` — Provider onboarding flow (portfolio, services, documents, payout methods) 

- `src/features/shell/AppShell.jsx` — Role‑aware App Shell (frame) used across the app 

- `src/features/dashboard/` — Role‑aware dashboards (Seller vs Provider) 

- `src/features/evzone/mylivedealz/` — Live commerce suite: 

  - `Promos/` (Create Promos) 

  - `PromoAds/` (distribution units formerly “Snippets”) 

  - `LiveSessions/` (schedule & run streams; “Open Studio” entry point) 

  - `LiveStudio/` (host console; mobile‑first, QR + share, cart/booking integration) 

  - `PostLiveStats/` (post‑live summary, followers captured, conversions) 

  - `StudioAnalytics/` (studio KPIs & diagnostics) 

- `src/features/catalog/` — Listings, Media Library, Templates 

- `src/features/orders/` — Orders, Express Orders, Returns, prints (Invoice/Packing Slip) 

- `src/features/finance/` — Wallet, Payouts, Statements 

- `src/features/channels/` — Channels, Compliance, Mapping (schemas, taxonomy) 

- `src/features/messages/`, `src/features/notifications/`, `src/features/help/` 

- `src/components/ui/` — shared UI atoms (Button, Input, Modal, Drawer, Tabs, Chips, Icon) 

- `src/components/icons/` — inline SVG icon set 

- `src/app/routes.js` — all route wiring (lazy via `safeLazy`/`lazy`) 

- `src/index.css` — Tailwind + EV tokens (`--ev-green`, `--ev-orange`, etc.) 

- `src/theme.js` — MUI theme (primary/secondary colors, radius) 

 

Environment & Run 

----------------- 

- Node 18 LTS, npm 9+ 

- Copy `.env.example` → `.env` then set values: 

  - `REACT_APP_APP_NAME=EVzone Seller` 

  - `REACT_APP_API_BASE=https://api.example.com` 

  - `REACT_APP_USE_MOCK=false` 

  - `REACT_APP_ANALYTICS=false` 

  - `REACT_APP_BUILD_VERSION=1` 

- Scripts: 

  - `npm start` — dev server 

  - `npm run build` — production build 

  - `npm test` — CRA tests (optional) 

  - `node scripts/healthcheck.mjs` — plug‑and‑play audit 

 

Design System & Tokens 

---------------------- 

- **CSS Variables** (declared in `src/index.css`): `--ev-green`, `--ev-orange`, `--ev-ink`, `--ev-radius`, etc. 

- **MUI Theme** (`src/theme.js`) sets palette + typography and mirrors the same tokens. 

- **Tailwind** is used for responsive layout and spacing; MUI for complex components. 

 

Routing & Wiring Guide 

---------------------- 

- All top‑level routes are defined in `src/app/routes.js` using `lazy` imports wrapped with `Suspense`. 

- Example pattern: 

  ```js 

  const Promos = safeLazy(() => import('../features/evzone/mylivedealz/Promos'), 'Promos'); 

  <Route path="/mylivedealz/promos" element={<Promos/>} /> 

  ``` 

- **Guarding**: Protect routes behind an `AuthGuard` and swap dashboards by **role**. 

- **Channel‑gating**: Sidebar comp reads `channels_enabled_v1` and renders desks only when enabled. 

 

Auth & Onboarding Flow 

---------------------- 

- **Auth** supports Password, Magic Link, OTP, Passkeys (stubs), and 2FA (TOTP demo). 

- **Onboarding** has separate tracks: 

  - **Seller**: Business profile → Catalog channels → Documents → Payout methods 

  - **Provider**: Service profile → Portfolio → Documents → Payout methods 

- **Documents** are uploaded via a drag‑and‑drop UI with queue + progress; on submit, user sees a **“Submitted — Pending Review”** timeline (Submitted → In Review → Approved). 

- **Approval** is performed by **Market Panel/Admin**; until approved, Shell/Dashboard remain locked to read‑only/info state. 

 

Live Commerce (MyLiveDealz) Highlights 

-------------------------------------- 

- **Promos**: campaigns with status (Draft, Pending Approval, Approved, Published, etc.); type filter (Products / Services / All) 

- **Promo Ads**: shareable distribution units; QR + smart link (UTM for WhatsApp vs QR vs direct link) 

- **Live Sessions**: schedule & ICS export; “Remind Me” preferences (email, SMS, WhatsApp) 

- **Live Studio**: mobile‑first host console; CTA in orange; unit selector (minutes → normalized) for services; attachments + voice notes (host‑only); auto transcription for accessibility 

- **Waitlist**: exportable table; real‑time TTL re‑hold prompt 

 

Data & Storage Notes 

-------------------- 

- Local/session storage keys used by canvases (examples): `session`, `trusted_devices_v1`, `channels_enabled_v1` 

- Avoid restricted globals (e.g., `location`) — always use `window.location` guarded, or the `URL` API with a safe fallback. 

- UTM construction uses `new URL(..., origin)` + `url.searchParams` pattern for safety. 

 

Testing, Lint, CI 

----------------- 

- **ESLint** + **Prettier** configured for JS‑only 

- CI (GitHub Actions) runs Node 18, build, and tests 

- Healthcheck script validates presence of entry files, env example, Tailwind/PostCSS, lint/format configs 

 

Security & Accessibility 

------------------------ 

- Passwordless + Passkeys stubs and 2FA demo can be swapped with your IdP 

- Role‑based UI visibility to prevent sensitive actions by non‑owners 

- Auto transcription for host voice notes for accessibility 

- Color contrast tested for green/orange palette 

 

Deployment 

---------- 

- `npm run build` produces `/build` 

- Provided `Dockerfile` builds and serves via `nginx:alpine` 

- Configure reverse proxy for SPA fallback (serve `index.html` for unknown routes) 

 

Troubleshooting 

--------------- 

- Lint: `no-restricted-globals` → replace bare `location` with guarded `window.location` or `URL` 

- Missing channels/desks → ensure `channels_enabled_v1` contains the enabled channel flags 

- White screen → check lazy import paths in `src/app/routes.js` 

 

Glossary 

-------- 

- **Channels/Desks**: vertical marketplaces (HealthMart, FaithMart, EduMart, etc.) 

- **Promo Ad**: shareable ad unit (was “Snippet”), includes QR and tracking params 

- **Studio**: seller host console for live commerce 

- **Post‑Live**: analytics and summaries after live sessions 