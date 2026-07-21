# Master Maintenance Frontend

The browser uses the backend API for master data. It no longer sends SQL to
Focus:

- `GET /api/masters` loads the dropdown.
- `GET /api/masters/:masterTypeId/details` loads the selected table.

Vite proxies `/api` to `http://localhost:3001` during development. Start both
applications in separate terminals:

```powershell
cd backend
npm install
npm run dev

cd frontend
npm install
npm run dev
```

For separate frontend/backend deployments, set `VITE_API_BASE_URL` to the
backend's public URL.
