# AI Collaboration Log

## AI Tech Stack

- **Cursor IDE** — initial backend development (Claude model)
- **Amazon Kiro IDE** — frontend, integration, UI redesign, and Docker (Claude-based Auto model)

---

## Log 1 - Backend API Generation

### Prompt:
> I am building an uptime monitoring MVP. Create only the backend. Stack: Node.js, Express, MongoDB, Mongoose. Requirements: Express server, MongoDB connection, clean folder structure, URL model.

### AI Mistake / Problem:
The generated backend structure was clean and the server setup was fine. But the URL model only had basic fields like the URL string and some metadata. It was missing everything needed for monitoring — no status field, no response time, no HTTP code, no last checked timestamp. The model was a good starting point, but incomplete for the actual monitoring requirements.

### Fix / Course Correction:
I followed up with a more specific prompt listing exactly what fields the URL document needed to track. Once I clarified the requirements, the AI updated the schema correctly. The initial gap was just that I hadn't been specific enough in the first prompt about what data needed to be stored.

---

## Log 2 - MongoDB Schema Design

### Prompt:
> Each URL should store: url, current status UP/DOWN, latest response time, latest HTTP status code, last checked timestamp. Also store history of every health check.

### AI Mistake / Problem:
The AI's first approach was to add a `history` array inside the URL document to store every check. It worked, but as I thought about it more, keeping every check result inside the same document meant the URL document would keep growing with each ping. It also made it harder to query checks independently.

### Fix / Course Correction:
I asked the AI to use a separate `HealthCheck` collection instead. The `Url` document keeps only the latest result for quick dashboard reads, and each check gets saved as its own `HealthCheck` document. This made the data cleaner and easier to work with — querying history for a specific URL is straightforward, and the URL document stays small.

---

## Log 3 - Health Check Monitoring Service

### Prompt:
> Create a background monitoring service. Use: node-cron, axios. Every 60 seconds: fetch URLs from MongoDB, send HTTP request, measure response time, store status code, mark URL UP or DOWN, push result into history array.

### AI Mistake / Problem:
The generated service ran the cron job and updated the URL document, but it wasn't writing to the `HealthCheck` collection at all. The two-collection design from the previous step didn't carry over into the monitor implementation — it was only updating the latest snapshot and not saving any history.

### Fix / Course Correction:
I pointed this out and asked it to do both writes on each check — create a new `HealthCheck` record for history, then update the parent `Url` with the latest result. After that change the monitoring service worked as intended.

---

## Log 4 - Frontend Dashboard Generation

### Prompt:
> Create React Vite frontend. Need: input box to add URL, dashboard cards showing URL, UP/DOWN status, response time, last checked. Use: React, Tailwind, Axios.

### AI Mistake / Problem:
The Vite scaffold ran but the dev server started automatically mid-process, which cut the setup short. The `index.html` file — which Vite needs in the project root — was never created. Every request to `localhost:5173` returned a 404. It wasn't obvious at first because the Vite process showed as running.

### Fix / Course Correction:
After checking the folder structure I noticed `index.html` was missing and had it created manually. There was also a secondary issue where Vite was only binding to IPv6 on Windows, so `localhost` wasn't resolving to it. Adding `host: '0.0.0.0'` to `vite.config.js` fixed that.

---

## Log 5 - Frontend and Backend Integration

### Prompt:
> Connect React frontend with backend APIs. Backend runs on localhost:5000. Refresh dashboard every 5 seconds.

### AI Mistake / Problem:
The initial version had the frontend making requests directly to `localhost:5000`, which meant the backend URL was hardcoded in the React code. This would break in any other environment and would also cause CORS issues in production.

### Fix / Course Correction:
I had the AI set up Vite's dev proxy so `/api` requests go through the dev server to the backend. For the Docker setup, the same proxy responsibility moves to nginx. That way the frontend code never references the backend URL directly — it just calls `/api/urls` and the environment handles where that goes.

---

## Log 6 - UI Redesign

### Prompt:
> Improve the frontend UI. Goal: professional monitoring dashboard similar to UptimeRobot or Better Stack. Dark theme, summary stat cards, table layout, pulse indicator, loading skeleton, empty state. Split into components.

### AI Mistake / Problem:
The first UI worked but looked like a basic React prototype — light gray background, simple cards in a grid, no real visual hierarchy. It didn't feel like a monitoring tool, more like a default Tailwind starter.

### Fix / Course Correction:
I gave the AI a clearer direction — dark theme, a stat summary bar at the top, and a proper table layout for the services instead of cards. I also asked it to split the single `App.jsx` into focused components. I specifically asked for response time to be color-coded by value since that adds actual signal. The result looked much closer to a real monitoring dashboard.

---

## Log 7 - Dockerization

### Prompt:
> Dockerize my MERN uptime monitor. Requirements: single docker compose up command, services: frontend, backend, mongodb.

### AI Mistake / Problem:
The first Docker setup was more development-oriented. The frontend container was running the Vite dev server, and the backend port was being exposed directly to the host. It worked locally, but did not match the final containerized workflow I wanted for the submission.

### Fix / Course Correction:
I asked the AI to adjust it — the frontend should build the static assets with Vite and serve them through nginx, not run the dev server. The nginx config also handles the API proxy, so the frontend communicates with the backend through nginx, keeping the setup closer to a single deployable application. After this change, `docker compose up --build` starts everything cleanly and the app is accessible on port 80.
