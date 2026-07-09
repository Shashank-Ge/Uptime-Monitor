# Uptime Monitor

A full-stack web application for monitoring URL availability. It periodically pings registered endpoints, records the HTTP status code and response time for each check, and displays the current state of every service on a live dashboard that refreshes automatically.

---

## Screenshots

### Dashboard Overview
![Dashboard](Screenshots/image-1.png)

### Monitoring Table
![URL Monitoring](Screenshots/image-2.png)

### Health Check History
![Health Check History](Screenshots/image-3.png)

---

## Features

- Register any URL for continuous monitoring
- Automatic health checks every 60 seconds via a background cron job
- Live dashboard with summary stats — total services, operational count, degraded count, average response time
- Per-service status indicator showing Operational or Down
- Relative freshness label under each status badge (e.g. "checked 12s ago"), updated in real time
- Response time in milliseconds, color-coded by threshold (green / yellow / red)
- HTTP status code displayed per service, color-coded by class (2xx / 4xx / 5xx)
- Services sorted by priority — Down first, then slow, then healthy
- Full health check history per service, viewable in a modal
- Clear history for an individual service without stopping monitoring
- Delete confirmation dialog before removing a service
- Last updated timestamp in the header, refreshed on every successful poll
- Loading skeleton on initial dashboard load
- Responsive layout built with Tailwind CSS
- Fully containerized — runs with a single `docker compose up --build` command

---

## Architecture

```
         Browser
            |
            v
  Frontend (React + nginx) — port 80
            |
         /api/* proxy
            |
            v
   Backend API (Express) — port 5000 (internal)
            |
      +-----+-----+
      |           |
      v           v
  MongoDB    Background Monitor
             (node-cron + axios)
```

**Request flow:** The browser communicates only with the nginx container on port 80. Static React assets are served directly by nginx. Any request to `/api/*` is proxied to the Express backend on port 5000, which is not exposed to the host.

**Monitoring flow:** On startup the backend connects to MongoDB and launches a cron job. Every 60 seconds it fetches all active URLs, sends an HTTP GET to each with a 10-second timeout, measures the round-trip time, and writes two records — a new `HealthCheck` document for history and an in-place update on the `Url` document for the latest snapshot.

**Frontend updates:** The React app polls `GET /api/urls` every 5 seconds and re-renders the table with fresh data. No WebSocket connection is required.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB 7, Mongoose 8 |
| Monitoring | node-cron 4, Axios |
| Containerization | Docker, Docker Compose, nginx |

---

## Project Structure

```
uptime-monitor/
├── backend/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── models/           # Url and HealthCheck schemas
│   │   ├── routes/           # Express route handlers
│   │   ├── services/         # Background cron monitor
│   │   ├── app.js
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Header, AddUrlForm, ServiceTable,
│   │   │                     # HistoryModal, ConfirmDialog, LoadingSkeleton
│   │   ├── hooks/            # useRelativeTime
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── AI_LOG.md
└── README.md
```

---

## Getting Started

### Prerequisites

[Docker Desktop](https://www.docker.com/products/docker-desktop) (with Docker Compose support) is the only prerequisite. Node.js does not need to be installed locally.

---

## Setup

```bash
docker compose up --build
```

This builds the frontend and backend images, pulls MongoDB 7, and starts all three containers. Open the application at:

```
http://localhost
```

---

## System Verification

Follow these steps to verify that UP and DOWN detection, history recording, and history clearing all work correctly.

**1. Start the application**

```bash
docker compose up --build
```

**2. Open the dashboard**

Navigate to `http://localhost`.

**3. Add a reachable URL**

Enter the following in the input field and click Add:

```
https://example.com
```

Wait up to 60 seconds for the first check to complete. Expected result:
- Status shows **Operational**
- HTTP code shows `200`
- Response time appears in milliseconds
- Last checked timestamp updates
- Relative time label appears under the status badge

**4. Add an unreachable URL**

```
https://this-domain-does-not-exist-123456789.com
```

Wait up to 60 seconds. Expected result:
- Status shows **Down**
- HTTP code shows `—` (no HTTP response — DNS failure)
- Response time reflects the time elapsed before failure
- The Down service appears at the top of the table (priority sorting)
- Dashboard updates automatically without a page refresh

**5. View health check history**

Hover over any service row and click **History**. A modal opens showing a table of past checks. Each row includes:
- Checked at timestamp
- Status
- HTTP status code
- Response time

**6. Clear history**

Inside the history modal, click **Clear History** at the bottom. A confirmation dialog appears with the message that monitoring will continue normally. Confirm the action. Expected result:
- History table shows the empty state
- The monitored service remains in the dashboard
- After the next 60-second check cycle, new history entries appear automatically

---

## Docker

The application runs as three containers on an internal bridge network (`uptime-net`).

| Container | Description |
|---|---|
| `uptime-frontend` | Vite-built React app served by nginx on port 80. Proxies `/api/*` to the backend. |
| `uptime-backend` | Express API and background monitoring service on port 5000 (internal only). |
| `uptime-mongodb` | MongoDB 7 with a named volume (`mongo_data`) for data persistence. Internal only. |

```bash
# Build and start
docker compose up --build

# Stop
docker compose down
```

---

## Deployment Sketch

For this scale, a single VM running Docker Compose is sufficient.

```
User
  |
  v
Frontend (nginx) — port 80
  |
  v
Express Backend — internal
  |
  v
MongoDB (container or MongoDB Atlas)
```

Copy the repository to an EC2 instance (or equivalent VM) and run `docker compose up -d`. No code changes are required. To use a managed database instead of the MongoDB container, replace the `MONGODB_URI` value in `docker-compose.yml` with a MongoDB Atlas connection string.

---

## Future Improvements

- Email or webhook alerts when a service transitions from Up to Down
- User authentication so each account manages its own set of services
- Configurable check intervals per service instead of a global 60 seconds
- Response time history charts for trend visualization
- Search and filtering across monitored services
- Pagination for large numbers of registered URLs
