# EVzone Seller — Plug & Play (CRA + MUI + Tailwind, JS)

## Quick Start
```bash
npm ci
cp .env.example .env
npm start
```

## Build / Preview
```bash
npm run build
npx serve -s build -l 5174
```

## Scripts
- `npm start` — CRA dev server
- `npm run build` — production build
- `npm test` — CRA tests (none included by default)
- `node scripts/healthcheck.mjs` — sanity checks

## Environment
- `REACT_APP_API_BASE` — backend API base URL
- `REACT_APP_USE_MOCK` — `true` to use mock endpoints (if implemented)
- `REACT_APP_ANALYTICS` — enable analytics
- `REACT_APP_BUILD_VERSION` — build tag

## Tech
- React 18, CRA
- MUI 5 (Material), Tailwind 3
- Router v6
- Design tokens in `src/index.css` (`--ev-green`, `--ev-orange`, etc.)

## Notes
- App shell: `src/features/shell/AppShell.jsx`
- Routes: `src/app/routes.js`
- Theme: `src/theme.js`
- Global styles: `src/index.css`
