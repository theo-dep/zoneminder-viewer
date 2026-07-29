# ZoneMinder Viewer

A web ZoneMinder Viewer SPA, built with **Preact**, **TypeScript** and **Vite**.

## Requirements

- Node.js **20.19+** or **22.12+** (required by Vite 8)
- npm

## Getting started

```bash
npm install      # install dependencies
npm run dev      # start the dev server (http://localhost:5173)
```

## Scripts

| Script              | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the Vite dev server with HMR           |
| `npm run build`     | Type-agnostic production build into `dist/`  |
| `npm run preview`   | Serve the production build locally           |
| `npm run typecheck` | Run `tsc --noEmit` (strict mode)             |

## ZoneMinder server configuration (CORS)

The app talks to the ZoneMinder API (`/api/host/login.json`, `/api/monitors.json`) and the streaming CGI (`/cgi-bin/nph-zms`). Because the web app runs from a different origin than your ZoneMinder server, the server must allow **cross-origin requests**:

- Configure ZoneMinder / your reverse proxy (Apache or nginx) to send `Access-Control-Allow-Origin` for the app's origin, **or**
- Serve this app from the **same origin** as ZoneMinder (e.g. behind the same reverse proxy), which avoids CORS entirely.

Credentials are **not** stored by the app. The login form uses standard `autocomplete` attributes so the browser's password manager (or an extension such as Bitwarden) handles saving and pre-filling — the web equivalent of the desktop app's keychain integration.

## Project structure

```
src/
  api.ts             ZoneMinder REST calls (login, refresh, monitors)
  store/appStore.ts  Global state via @preact/signals + token refresh + history
  styles/            Design tokens (theme.ts), globals.css, utils
  types/             Shared TypeScript interfaces
  components/        Atomic UI (buttons, fields, header, drawer, monitor tiles…)
  views/             LoginView, LoaderView, MonitorsView, MonitorView
  components/AppRouter.tsx  Signal-driven view switching + StackView transitions
  App.tsx, main.tsx  Entry point
```

## Notes

- **Live video** uses the ZoneMinder MJPEG stream rendered natively in an `<img>` (no polling). On a stream error (e.g. an expired token) the app re-fetches the monitor list, transparently refreshing tokens when needed.
- **Tokens** are refreshed automatically on a timer (access token shortly before its 60-minute expiry; a full re-login shortly before the refresh token's 24-hour expiry).
