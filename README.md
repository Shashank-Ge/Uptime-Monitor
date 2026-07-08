# Uptime Monitor

A full-stack web application that monitors user-provided URLs by periodically sending HTTP requests to each endpoint. The dashboard displays the current operational status, HTTP status code, response time, and the timestamp of the last check for every registered URL. The dashboard refreshes automatically every 5 seconds.

---

## Screenshots

### Dashboard
![alt text](Screenshots/image.png)

### URL Monitoring
![alt text](Screenshots/image-1.png)

---

## Features

- Add any URL for continuous monitoring
- Automatic health checks running every 60 seconds via a background service
- Live status dashboard showing Operational or Down per endpoint
- Response time displayed in milliseconds, color-coded by latency
- HTTP status code displayed per check
- Last checked timestamp per URL
- Full check history stored per URL in the database
- Responsive UI built with Tailwind CSS
- Fully containerized — runs with a single Docker Compose command

---

## Architecture

```
         Browser
            |
            v
  Frontend (React + nginx)
            |
         /api/* proxy
            |
            v
   Backend API (Express)
            |
     +------+------+
     |             |
     v             v
  MongoDB    Background Monitor
             (node-cron + axios)
```

**Request flow:** The browser talks only to the nginx container on port 80. Static React files are served directly by nginx. API requests (`/api/*`) are proxied to the Express backend on port 5000 (internal).

**Monitoring flow:** On startup, the backend launches a cron job that runs every 60 seconds. For each active URL, it sends an HTTP GET with a 10-second timeout, measures the round-trip time, then writes two records — a `HealthCheck` document for history and an in-place update on the `Url` document for the latest snapshot. The frontend polls `GET /api/urls` every 5 seconds and re-renders the table.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB 7, Mongoose |
| Monitoring | node-cron, Axios |
| Containerization | Docker, Docker Compose, nginx |

---

## Project Structure

```
uptime-monitor/
├── backend/
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── models/         # Url and HealthCheck schemas
│   │   ├── routes/         # Express route handlers
│   │   ├── services/       # Background monitoring cron job
│   │   ├── app.js
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Header, AddUrlForm, ServiceTable, LoadingSkeleton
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

[Docker Desktop](https://www.docker.com/products/docker-desktop) (with Docker Compose support) is the only prerequisite required to run this project.

---

## Setup

Clone the repository and run:

```bash
docker compose up --build
```

Docker Compose builds the frontend and backend images, pulls the MongoDB image, and starts all three containers. Once running, open:

```
http://localhost
```

The application is served on port 80 by the nginx container.

---

## System Verification

These steps demonstrate both the UP and DOWN detection behavior.

**1. Start the application**

```bash
docker compose up --build
```

**2. Open the dashboard**

Navigate to `http://localhost` in your browser.

**3. Add a healthy URL**

Enter the following URL in the input field and click Add:

```
https://example.com
```

Expected result after the next check cycle (up to 60 seconds):
- Status badge shows **Operational**
- HTTP status code shows `200`
- Response time displayed in milliseconds
- Last checked timestamp updated

**4. Add an unreachable URL**

Enter the following URL:

```
https://this-domain-does-not-exist-123456789.com
```

Expected result after the next check cycle (up to 60 seconds):
- Status badge shows **Down**
- HTTP status code shows `—` (no HTTP response received — DNS failure or timeout)
- Response time reflects time elapsed before failure
- Dashboard updates automatically on the next poll

The monitoring interval is **60 seconds**. After adding a URL, wait up to one full minute for the first result to appear.

---

## Docker

The application runs as three containers orchestrated by Docker Compose on an internal bridge network (`uptime-net`).

| Container | Description |
|---|---|
| `uptime-frontend` | Vite-built React app served by nginx on port 80. Also proxies `/api/*` to the backend. |
| `uptime-backend` | Express API and background monitoring service. Runs on port 5000, internal only. |
| `uptime-mongodb` | MongoDB 7 with a named volume for data persistence. Internal only. |

```bash
# Start all containers
docker compose up --build

# Stop all containers
docker compose down
```

---

## Deployment Sketch

For this scale, a single cloud VM running Docker Compose is sufficient.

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

Copy the repository to an EC2 instance (or any equivalent VM) and run `docker compose up -d`. The setup works as-is without any code changes. For a more managed option, the MongoDB container can be replaced with MongoDB Atlas by updating the `MONGODB_URI` environment variable in `docker-compose.yml`.

---

## Future Improvements

- **Authentication** — user accounts so each user manages their own set of URLs
- **Configurable check intervals** — allow per-URL polling frequency instead of a fixed 60 seconds
- **Email or webhook notifications** — alert when a URL transitions from UP to DOWN
- **Uptime history charts** — visualize response time trends and status history over time
- **Pagination and search** — useful once the number of monitored URLs grows
- **HTTPS support** — SSL termination at the nginx level for public deployments
