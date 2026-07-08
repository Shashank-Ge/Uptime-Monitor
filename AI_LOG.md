# AI Collaboration Log

## AI Tech Stack

- **Tool:** Kiro (Amazon Kiro IDE)
- **Model:** Auto (Claude-based)
- **Usage:** All prompts were typed directly into the Kiro chat panel. The AI generated, debugged, and connected every layer of the stack.

---

## Project: Uptime Monitor — Full Stack MERN

---

## Step-by-Step Prompts & What Shipped

---

### Step 1 — Background Monitoring Service

**Prompt:**
> Create a background monitoring service. Use: node-cron, axios. Every 60 seconds: fetch URLs from MongoDB, send HTTP request, measure response time, store status code, mark URL UP or DOWN, push result into history array. Keep implementation simple.

**What was generated:**
- `src/services/monitor.js` — cron job using `node-cron` (`*/1 * * * *`) that fetches all active URLs, fires `axios.get` per URL, measures `Date.now()` delta, creates a `HealthCheck` document, and updates the `Url` document with latest status
- `src/server.js` updated to call `startMonitor()` after MongoDB connects
- `npm install node-cron axios` executed automatically

**Key implementation decisions made by AI:**
- Used `Promise.allSettled` so one failing URL doesn't block others
- 10 second axios timeout per request
- HTTP status 200–399 = UP, anything else or network error = DOWN

---

### Step 2 — Project Folder Restructure

**Prompt:**
> Is my file folder structure correct? [screenshot of VS Code explorer]

**Problem identified:**
All backend code (`src/`, `package.json`, `.env`) was sitting at the root instead of inside `/backend`. The assignment required `/backend` and `/frontend` as sibling folders.

**Fix:**
```powershell
Move-Item src backend\src
Move-Item package.json backend\package.json
Move-Item package-lock.json backend\package-lock.json
Move-Item .env backend\.env
Move-Item .env.example backend\.env.example
Move-Item node_modules backend\node_modules
```

**Result:** Clean root with `backend/`, `frontend/`, `.gitignore` only.

---

### Step 3 — React Vite Frontend Scaffold

**Prompt:**
> Create React Vite frontend for uptime monitor. Need: input box to add URL, dashboard cards showing URL, UP/DOWN status, response time, last checked. Use: React, Tailwind, Axios. Keep UI clean.

**What was generated:**
- `npm create vite@latest frontend -- --template react` scaffolded
- `npm install tailwindcss @tailwindcss/vite axios` installed
- `frontend/vite.config.js` updated with `@tailwindcss/vite` plugin and proxy:
  ```js
  proxy: { '/api': 'http://localhost:5000' }
  ```
- `frontend/src/index.css` set to `@import "tailwindcss"`
- `frontend/src/App.jsx` written with:
  - `GET /api/urls` polling every 5 seconds via `setInterval`
  - `POST /api/urls` on form submit
  - `DELETE /api/urls/:id` on card remove
  - Status badge component
  - URL cards grid

---

### Step 4 — Connect Frontend to Backend APIs

**Prompt:**
> Connect React frontend with backend APIs. Backend: POST localhost:5000/api/urls, GET localhost:5000/api/urls. Refresh dashboard every 5 seconds.

**Changes:**
- `vite.config.js` proxy updated to `http://localhost:5000`
- Poll interval changed from 30s → 5s
- `backend/.env` PORT changed from 3000 → 5000
- `cors` package installed and added to `backend/src/app.js`:
  ```js
  app.use(cors());
  ```

---

### Step 5 — Debugging: Frontend Not Loading

**Problem:**
Browser showed "This localhost page can't be found" at `http://localhost:5173` even though both servers were running.

**Diagnosis process:**
1. Confirmed both `npm run dev` processes were running
2. Ran `netstat -ano | findstr :5173` — found Vite was binding to `[::1]` (IPv6 only), not `127.0.0.1`
3. Windows was resolving `localhost` → `127.0.0.1` (IPv4), missing the IPv6 listener

**Fix:**
Added `host: '0.0.0.0'` to `vite.config.js`:
```js
server: {
  host: '0.0.0.0',
  proxy: { '/api': 'http://localhost:5000' }
}
```

**Second problem found:**
`index.html` was missing from `frontend/` root — Vite requires it there as the entry point. The Vite scaffold had been interrupted by the dev server starting immediately, so `index.html` was never written to disk.

**Fix:**
Created `frontend/index.html` manually with correct `<div id="root">` and `<script type="module" src="/src/main.jsx">`.

---

### Step 6 — Course Correction: History Array / HealthCheck Schema

**Problem:**
The initial `Url` model only stored the **latest** check result (single `status`, `responseTimeMs`, `httpStatusCode` fields on the document). The assignment required every individual check to be stored so the full history is preserved.

**What the AI initially did:**
Stored results by overwriting fields on the `Url` document — meaning only the most recent ping was kept. History was lost on every new check.

**Fix applied:**
Introduced a separate `HealthCheck` collection with its own Mongoose schema:

```js
// HealthCheck.js
const healthCheckSchema = new mongoose.Schema({
  url: { type: mongoose.Schema.Types.ObjectId, ref: 'Url', required: true },
  status: { type: String, enum: ['UP', 'DOWN'], required: true },
  responseTimeMs: { type: Number, default: null },
  httpStatusCode: { type: Number, default: null },
  checkedAt: { type: Date, default: Date.now },
});
healthCheckSchema.index({ url: 1, checkedAt: -1 });
```

Each cron tick now does **two writes**:
1. `HealthCheck.create(...)` — appends a new record to history
2. `Url.findByIdAndUpdate(...)` — updates the latest snapshot on the URL document for fast dashboard reads

This gives full historical data without bloating the `Url` document with an unbounded array.

---

### Step 7 — Professional UI Redesign

**Prompt:**
> Improve ONLY the frontend UI/UX. Goal: professional infrastructure monitoring dashboard similar to UptimeRobot, Datadog, Better Stack. Requirements: dark SaaS theme, summary stat cards, table layout for services, pulse indicator for live status, loading skeleton, empty state, split into components.

**What was generated:**

New component structure:
```
frontend/src/
  App.jsx                      (state + API calls only)
  components/
    Header.jsx                 (app title, live pulse, 4 stat cards)
    AddUrlForm.jsx             (form with spinner, success/error feedback)
    ServiceTable.jsx           (table with status badges, response time coloring)
    LoadingSkeleton.jsx        (animated placeholder rows)
```

Design decisions:
- Dark zinc/slate palette (`zinc-950` background) — matches Datadog/Better Stack aesthetic
- Response time color-coded: green <300ms, yellow <800ms, red ≥800ms
- Operational badge has animated ping dot (Tailwind `animate-ping`)
- Delete button revealed on row hover only — keeps table clean
- Summary bar: Total, Operational, Degraded, Avg Response Time
- `initialLoading` state shows skeleton before first API response

---

### Step 8 — Dockerization

**Prompt:**
> Dockerize my MERN uptime monitor. One command: docker compose up. Services: frontend, backend, mongodb.

**What was generated:**

`backend/Dockerfile` — node:20-alpine, copies only `src/` and `package*.json`, runs `npm ci --omit=dev`:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
EXPOSE 5000
CMD ["node", "src/server.js"]
```

`frontend/Dockerfile` — multi-stage build. Stage 1: Vite build. Stage 2: nginx serves `/dist`:
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

`frontend/nginx.conf` — serves static files and proxies `/api/` to the backend container by Docker DNS name:
```nginx
location /api/ {
    proxy_pass http://backend:5000;
}
```

`docker-compose.yml` — three services on a shared bridge network `uptime-net`. MongoDB never exposed to host. Only port 80 published:
```yaml
services:
  mongodb:  # internal only
  backend:  # internal only, env: MONGODB_URI=mongodb://mongodb:27017/...
  frontend: # ports: "80:80"
```

**Networking:** Docker's internal DNS resolves service names — `backend` resolves to the backend container IP, `mongodb` resolves to the MongoDB container IP. No hardcoded IPs needed.

---

## Summary

| Step | What AI Built | Human Correction Needed |
|------|--------------|------------------------|
| 1 | Background cron monitor | None |
| 2 | Identified wrong folder structure | Confirmed and approved move |
| 3 | Vite + React + Tailwind frontend | None |
| 4 | API connection + CORS | None |
| 5 | Debugged Vite IPv6 bind + missing index.html | Provided screenshots to diagnose |
| 6 | **History only stored latest result** | Prompted fix → separate HealthCheck collection |
| 7 | Full UI redesign into components | None |
| 8 | Docker multi-stage + compose | Docker Desktop not installed — user fixed |
