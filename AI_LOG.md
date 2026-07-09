# AI Collaboration Log

## AI Tech Stack

- **Cursor IDE** — initial backend development (Claude model)
- **Amazon Kiro IDE** — frontend, Docker, and iterative feature development (Claude-based Auto model)

---

## Log 1 - Backend Scaffold

### Prompt
> I am building an uptime monitoring MVP. Create only the backend. Stack: Node.js, Express, MongoDB, Mongoose. Requirements: Express server, MongoDB connection, clean folder structure, URL model.

### Initial AI Output
The AI generated a clean Express server setup with a MongoDB connection module, a basic `Url` model, and a working health check route. The folder structure was sensible and the server bootstrapped correctly. The `Url` model covered identity fields — URL string, name, and an `isActive` flag — but did not yet include any monitoring-specific fields such as current status, response time, HTTP status code, or last checked timestamp.

### Engineering Decision
I refined the model by specifying exactly what state each URL document needed to carry for the dashboard to function without additional queries. The final schema stores the latest monitoring snapshot directly on the `Url` document — `status`, `responseTimeMs`, `httpStatusCode`, and `lastCheckedAt` — making dashboard reads a simple collection scan rather than a join or aggregation.

---

## Log 2 - Database Schema: Health Check History

### Prompt
> Each URL should store: url, current status UP/DOWN, latest response time, latest HTTP status code, last checked timestamp. Also store history of every health check.

### Initial AI Output
The AI's initial approach embedded a `history` array inside the `Url` document to record every check result. This satisfied the basic requirement and would work correctly at small scale.

### Engineering Decision
I decided to separate the history into its own `HealthCheck` collection rather than embedding it. The reasoning was straightforward: an embedded array grows unboundedly with every check cycle, and querying or paginating check history independently becomes cumbersome when it lives inside a parent document. The final design keeps the `Url` document as a lightweight current-state snapshot and writes each individual check as a separate `HealthCheck` document, indexed on `{ url, checkedAt: -1 }` for efficient history queries. This also made it natural to add a history endpoint and a clear-history feature later without touching the URL schema.

---

## Log 3 - Background Monitoring Service

### Prompt
> Create a background monitoring service. Use: node-cron, axios. Every 60 seconds: fetch URLs from MongoDB, send HTTP request, measure response time, store status code, mark URL UP or DOWN.

### Initial AI Output
The AI generated a `node-cron` job that ran every 60 seconds, fetched active URLs, sent HTTP requests with axios, measured response time using `Date.now()`, and updated the `Url` document with the latest result. The core logic was correct. The initial version did not write to the `HealthCheck` collection — it only updated the snapshot on the `Url` document, so history was not being persisted.

### Engineering Decision
I clarified that each check cycle needs to perform two writes: insert a new `HealthCheck` record to build the history, then update the parent `Url` document with the latest state. I also reviewed the UP/DOWN classification logic — HTTP responses in the 200–399 range are marked UP, anything else or any network failure is marked DOWN — and kept it as generated since it matched the intended behavior. The final service uses `Promise.allSettled` so a single failing URL does not block the rest of the batch.

---

## Log 4 - Dashboard and User Experience

### Prompt
> Create React Vite frontend. Then: improve the UI to look like a professional monitoring dashboard similar to UptimeRobot or Better Stack. Dark theme, summary stat cards, table layout, status indicators, loading states, empty state. Split into components.

### Initial AI Output
The AI produced a functional React dashboard that covered the core requirements — URL input, polling every 5 seconds, status display, and delete. The initial visual design was straightforward: a light background, simple card grid, and a single-file component. It worked correctly but read more like a starter template than a monitoring tool.

### Engineering Decision
I directed a redesign toward a dark zinc-based theme with a persistent header bar carrying summary stats (total, operational, degraded, average response time). The service list moved from cards to a table, which scales better as the number of monitored endpoints grows and makes status comparison across rows easier to scan. I specified that response times should be color-coded by threshold — green under 300ms, yellow up to 800ms, red above — since that communicates health at a glance without requiring the user to read numbers. I also requested the component be split into focused files (`Header`, `AddUrlForm`, `ServiceTable`, `HistoryModal`, `ConfirmDialog`) to keep each piece independently maintainable. Additional UX improvements — delete confirmation, check history modal, relative freshness timestamps, and service sorting by priority — were added incrementally in subsequent prompts, each reviewed and adjusted before being kept.

---

## Log 5 - Dockerization

### Prompt
> Dockerize my MERN uptime monitor. Requirements: single docker compose up command, services: frontend, backend, mongodb.

### Initial AI Output
The AI produced a `docker-compose.yml` with three services and individual Dockerfiles. The initial frontend container ran the Vite development server, and the backend port was exposed directly to the host. This was a reasonable starting point but was oriented toward a development workflow rather than a self-contained deployable application.

### Engineering Decision
I adjusted the frontend build to use a multi-stage Dockerfile: Vite compiles the static assets in a builder stage, and nginx serves them in the final image. The nginx configuration also takes on the API proxy responsibility — forwarding `/api/*` requests to the backend container by Docker service name — which is the same role the Vite dev proxy played during local development. This keeps the backend and MongoDB containers internal to the Docker network with no host-exposed ports beyond port 80. The result is a setup where `docker compose up --build` starts the complete application and the frontend, backend, and database are fully isolated from the host environment.
