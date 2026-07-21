# Master Maintenance API

This MVC API exposes master data without exposing SQL to the frontend. It uses
the user's Focus session to call the Focus8 database API from the backend.

- `GET /api/health`
- `GET /api/masters`
- `GET /api/masters/:masterTypeId/details`

The default Focus8 API URL is `http://localhost/focus8API`. Set
`FOCUS_API_BASE_URL` in `.env` only when your Focus8 API uses another address.

```powershell
npm install
npm run dev
```

The frontend development server proxies `/api` to port `3001`. For production,
set `VITE_API_BASE_URL` to the backend API URL or route `/api` through the web
server to this process.
