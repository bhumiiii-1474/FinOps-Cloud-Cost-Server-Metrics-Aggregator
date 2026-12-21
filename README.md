# FinOps Cloud Cost & Server Metrics Aggregator

Full-stack FinOps dashboard (React + Express + PostgreSQL) that puts server metrics
(CPU, memory, disk, status) and cloud cost data in one place, flags underutilized
resources with a rule-based engine, and estimates how much each fix would save.

## What is implemented

| Feature | Where |
|---|---|
| Centralized view of server metrics + cloud cost | `Dashboard.jsx`, `Servers.jsx`, `Costs.jsx` / `dashboardController.js`, `Server.js`, `Cost.js` |
| Rule-based recommendation engine with savings estimate | `backend/services/recommendationEngine.js`, thresholds in `backend/config/rules.js`, `Recommendations.jsx` |
| JWT authentication (bcrypt passwords, 1-day token) | `authController.js`, `middleware/authMiddleware.js` (applied to **every** `/api` route except `/api/auth`), frontend `ProtectedRoute` |
| Per-user data (Admin sees all, User sees own) | `backend/utils/scope.js` |
| Charts (line + bar, Recharts) | `MetricChart.jsx` - cost by service, daily spend, CPU/memory per server, usage trend |
| Alerts generated from thresholds (CPU / memory / disk / inactivity), auto-resolved when fixed | `services/alertEngine.js`, `models/Alert.js` |
| PDF reports (summary, recommendations, servers, costs, alerts) with authenticated download | `reportGeneratorController.js`, `Reports.jsx` |

### Recommendation rules (editable in `backend/config/rules.js`)

| Condition | Recommendation | Estimated saving |
|---|---|---|
| Stopped 30+ days | Delete Idle Server | 100% of monthly cost |
| Running, CPU < 20% and memory < 30%, unused 7+ days | Shutdown Server | 100% |
| Running, CPU < 20% and memory < 30%, used recently | Downsize Instance | 50% |
| CPU or memory > 85% | High Usage - Upgrade | none (protects performance) |
| Disk > 80% | Expand Storage | none |
| otherwise | Running Normally | none |

Savings are estimates computed from each server's recorded monthly cost.

## Setup

Requirements: Node.js 18+, PostgreSQL 13+.

**1. Database** - create an empty DB, then run the script (paste it into pgAdmin's Query Tool, or use psql):

    CREATE DATABASE finopsdb;
    -- connect to finopsdb, then run the whole file:
    psql -U postgres -d finopsdb -f database/finopsdb.sql

**2. Backend**

    cd backend
    npm install
    cp .env.example .env        # then edit DB_PASSWORD and JWT_SECRET
    npm run dev                 # http://localhost:5000

**3. Frontend**

    cd frontend
    npm install
    npm run dev                 # http://localhost:5173

(Or from the project root: `npm run install:all`, then `npm run dev:backend` / `npm run dev:frontend`.)

### Demo logins

| Email | Password | Role |
|---|---|---|
| admin@gmail.com | admin123 | Admin (sees all data) |
| bhumika14@gmail.com | 123456 | Admin |

New accounts created on the Register page are role `User`: they only see their own data,
which starts empty - use **Servers -> + Add Server** to add some.

## API (all except `/api/auth/*` need `Authorization: Bearer <token>`)

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | create account / get JWT |
| GET | `/api/dashboard/summary` | totals, averages, open alerts, potential saving |
| GET / POST | `/api/servers` | list / add servers |
| GET | `/api/servers/cpu` | CPU, memory, disk per server |
| GET | `/api/servers/:id/history` | usage trend for one server |
| GET | `/api/servers/alerts` | re-evaluates rules, returns alerts |
| GET | `/api/costs/chart`, `/services`, `/daily` | cost by service, budget table, daily trend |
| GET | `/api/recommendations` | rule engine output + summary |
| GET / POST | `/api/reports`, `/api/reports/generate` | list / generate PDF |
| GET | `/api/reports/:id/download` | download a PDF (owner or Admin only) |

## Tests

    cd backend && npm test      # unit tests for the recommendation and alert rules

## Notes
- The data is demo data seeded by `database/finopsdb.sql`; there is no live connection to AWS/Azure/GCP billing APIs.
  Metrics and costs are read from the database (add servers in the UI or insert rows).
- Re-running `database/finopsdb.sql` resets all data. Never commit your real `.env`.

