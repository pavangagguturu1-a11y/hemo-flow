# HEMO-FLOW // Hematology Transfusion Logistics OS

Production-ready full-stack transfusion logistics platform built with a clinical **White & Blood-Red** theme.

## Architecture & Ports
- **Frontend (`hemo-flow-frontend/`):** React + TypeScript + Vite + Tailwind CSS + Framer Motion + Lucide React + Recharts + React Leaflet (`http://localhost:5173`)
- **Backend (`hemo-flow-backend/`):** Java 21 + Spring Boot 3 + Spring Web + Spring Data JPA + Spring Security (BCrypt + JWT RBAC) (`http://localhost:8080`)
- **Database (`hemoflow_db`):** PostgreSQL managed via pgAdmin 4 (`localhost:5412`)

## Database Setup (pgAdmin 4)
1. Create database `hemoflow_db` in PostgreSQL on port `5412`.
2. Run [`hemo-flow-backend/src/main/resources/schema.sql`](hemo-flow-backend/src/main/resources/schema.sql) in pgAdmin 4 Query Tool.
3. Run [`hemo-flow-backend/src/main/resources/data.sql`](hemo-flow-backend/src/main/resources/data.sql) in pgAdmin 4 Query Tool.

### Seeded Credentials
- **Doctor (`DOCTOR`):** `malla.pramod@hemoflow.org` / `Doctor@2026`
- **Donor (`DONOR`, `O-`):** `vishal@hemoflow.org` / `Donor@2026`

## Running Locally
### Backend (`http://localhost:8080`)
```bash
cd hemo-flow-backend
./mvnw spring-boot:run
```
*(Set `POSTGRES_USER` and `POSTGRES_PASSWORD` environment variables if your PostgreSQL credentials differ from `postgres`/`postgres`.)*

### Frontend (`http://localhost:5173`)
```bash
cd hemo-flow-frontend
npm install
npm run dev
```

## Verification & Testing
- **Backend JUnit 5 & MockMvc:** `cd hemo-flow-backend && ./mvnw clean test`
- **Frontend Vitest & TypeScript Build:** `cd hemo-flow-frontend && npm test && npx tsc --noEmit && npm run build`
- **Playwright Browser E2E:** `cd hemo-flow-frontend && npm run test:e2e`
