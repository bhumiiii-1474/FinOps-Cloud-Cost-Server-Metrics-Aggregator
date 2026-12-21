# FinOps Cloud Cost & Server Metrics Aggregator

A full-stack FinOps dashboard that centralizes server performance metrics and cloud cost information in one platform. It helps monitor CPU, memory, disk utilization and server status, identify underutilized resources, generate optimization recommendations, and estimate potential cost savings using a rule-based recommendation engine.

The application includes authentication, role-based data access, interactive visualizations, automated alerts, and downloadable PDF reports.

## Key Features

| Feature | Description |
|---|---|
| Dashboard | Centralized overview of server metrics, cloud expenditure, alerts and potential savings. |
| Server Monitoring | Monitor CPU usage, memory utilization, disk usage and server status. |
| Cost Analysis | View cloud expenditure by service, daily spending trends and budget information. |
| Recommendation Engine | Identifies underutilized and high-usage servers using configurable rules. |
| Savings Estimation | Calculates estimated savings from server shutdown and instance downsizing recommendations. |
| Authentication | Secure registration and login using JWT authentication and bcrypt password hashing. |
| Role-Based Access | Admin users can access all data, while regular users can access their own records. |
| Interactive Charts | Visualize cost trends and server performance using line and bar charts. |
| Automated Alerts | Generates CPU, memory, disk and inactivity alerts based on configured thresholds. |
| PDF Reports | Generate and download reports containing server information, costs, recommendations and alerts. |

## Programming Languages

- **JavaScript (ES6+):** Application logic, frontend interactions and backend development.
- **SQL:** Database creation, table management, queries and relational data operations.
- **HTML5:** Structure of the web application.
- **CSS3:** Styling, layouts and responsive user interface design.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JSON Web Token (JWT), bcrypt |
| Data Visualization | Recharts |
| API Communication | Axios, REST APIs |
| Development Tools | Visual Studio Code, npm |
| Version Control | Git, GitHub |
| Database Management | pgAdmin, PostgreSQL |

## System Architecture

The application follows a client-server architecture.

1. **Frontend Layer:** React.js provides the dashboard, login, registration, server monitoring, cost analysis, recommendations and reports interfaces.
2. **Backend Layer:** Express.js handles REST API requests, authentication, authorization, business logic and communication with the database.
3. **Database Layer:** PostgreSQL stores user accounts, server information, cost records, recommendations, alerts and report details.
4. **Recommendation Layer:** A rule-based engine evaluates server utilization and recorded monthly costs to identify optimization opportunities.
5. **Reporting Layer:** Generates PDF reports using application data.

### Application Flow

```text
          React Frontend
                |
                | REST API Requests
                |
          Express Backend
                |
       +--------+---------+
       |        |         |
 Authentication Business  Report
   & Access     Logic    Generation
       |        |
       +--------+
                |
          PostgreSQL
                |
       Server & Cost Data
                |
       Recommendation Engine
                |
       Alerts & Savings Estimates
```

## Recommendation Engine

The recommendation engine evaluates server utilization, activity and monthly cost using configurable rules defined in:

`backend/config/rules.js`

| Condition | Recommendation | Estimated Saving |
|---|---|---|
| Server stopped for 30 or more days | Delete Idle Server | 100% of monthly cost |
| Running server with CPU below 20%, memory below 30%, and unused for 7 or more days | Shutdown Server | 100% |
| Running server with CPU below 20% and memory below 30%, but recently used | Downsize Instance | 50% |
| CPU or memory utilization above 85% | High Usage - Upgrade | No direct saving |
| Disk utilization above 80% | Expand Storage | No direct saving |
| None of the above conditions | Running Normally | No saving required |

Savings are estimates calculated from the server's recorded monthly cost. Actual savings depend on the resources and billing arrangements in use.

## Alerts and Monitoring

The alert engine evaluates server utilization against configured thresholds.

- CPU usage alerts.
- Memory utilization alerts.
- Disk usage alerts.
- Server inactivity alerts.
- Automatic alert resolution when the relevant condition is fixed.

Relevant implementation files:

- `backend/services/alertEngine.js`
- `backend/models/Alert.js`
- `backend/config/rules.js`

## Authentication and Authorization

The application implements:

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication with a one-day token expiry.
- Protected API routes.
- Role-based access control.
- Admin access to all records.
- Regular user access restricted to their own records.

Authentication-related implementation:

- `backend/controllers/authController.js`
- `backend/middleware/authMiddleware.js`
- `backend/utils/scope.js`
- `frontend/src/components/ProtectedRoute.jsx`
- `frontend/src/utils/auth.js`

## Project Structure

```text
FinOps-Cloud-Cost-Server-Metrics-Aggregator/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── reports/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── service/
│   │   └── utils/
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── database/
│   └── finopsdb.sql
│
├── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js 18 or above
- npm
- PostgreSQL 13 or above
- pgAdmin (optional, for database management)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/bhumiiii-1474/FinOps-Cloud-Cost-Server-Metrics-Aggregator.git
cd FinOps-Cloud-Cost-Server-Metrics-Aggregator
```

### 2. Set Up the Database

Create the PostgreSQL database:

```sql
CREATE DATABASE finopsdb;
```

Import the database schema and sample data:

```bash
psql -U postgres -d finopsdb -f database/finopsdb.sql
```

Alternatively, open `database/finopsdb.sql` in pgAdmin and execute the script after connecting to the `finopsdb` database.

### 3. Configure the Backend

```bash
cd backend
npm install
```

Create a local environment file from the example:

```bash
copy .env.example .env
```

Update the database credentials and JWT secret in `.env`.

Example configuration:

```env
PORT=5000
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=finopsdb
JWT_SECRET=your_secure_secret
```

Use the actual variable names required by your `.env.example` file.

Start the backend:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 4. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

### 5. Run from the Project Root

The root `package.json` also provides convenience scripts:

```bash
npm run install:all
```

Start the backend:

```bash
npm run dev:backend
```

Start the frontend in a separate terminal:

```bash
npm run dev:frontend
```

## Demo Login

| Email | Password | Role |
|---|---|---|
| admin@gmail.com | admin123 | Admin |

These are demo credentials only. Change them before deploying the application publicly.

Newly registered accounts receive the regular User role and can access their own records. Users can add server records through the Servers section.

## API Documentation

All API routes except `/api/auth/*` require JWT authentication using:

```http
Authorization: Bearer <token>
```

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate and obtain a JWT |
| GET | `/api/dashboard/summary` | Retrieve dashboard statistics |
| GET / POST | `/api/servers` | Retrieve or add servers |
| GET | `/api/servers/cpu` | Retrieve CPU, memory and disk metrics |
| GET | `/api/servers/:id/history` | Retrieve server usage history |
| GET | `/api/servers/alerts` | Evaluate and retrieve server alerts |
| GET | `/api/costs/chart` | Retrieve cost chart information |
| GET | `/api/costs/services` | Retrieve service-wise cost information |
| GET | `/api/costs/daily` | Retrieve daily spending information |
| GET | `/api/recommendations` | Retrieve optimization recommendations |
| GET / POST | `/api/reports` | Retrieve or create report records |
| POST | `/api/reports/generate` | Generate a PDF report |
| GET | `/api/reports/:id/download` | Download an authorized PDF report |

## Testing

Backend unit tests cover the recommendation engine and alert rules.

Run the tests:

```bash
cd backend
npm test
```

## Current Implementation and Limitations

- The application uses PostgreSQL database records and sample data supplied through `database/finopsdb.sql`.
- Server metrics and cost information are currently based on database records and demo data.
- Live integration with AWS, Microsoft Azure and Google Cloud billing or monitoring APIs is not implemented.
- The recommendation engine is rule-based; it does not use machine learning or predictive AI.
- Estimated savings are calculated using recorded monthly server costs.
- Running the SQL initialization script again resets the database data.

## Future Enhancements

- Integrate AWS CloudWatch for live server monitoring.
- Integrate AWS Cost Explorer for actual cloud expenditure data.
- Extend support for Azure and Google Cloud.
- Add historical cost analysis and forecasting.
- Introduce configurable budgets and cost threshold notifications.
- Improve resource optimization recommendations using historical usage patterns.

## Security Notes

- Never commit the actual `.env` file.
- Use strong JWT secrets and database passwords.
- Change demo credentials before public deployment.
- Keep environment variables and sensitive credentials private.

## Author

Developed as a FinOps and cloud resource monitoring project.
