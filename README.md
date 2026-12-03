# HUMANITY 2046 — The Museum of Human Achievements

> **"The Future We Built. The Stories We Keep."**  
> Created for **Nuit de l'Info 2026**.

An interactive digital museum celebrating 40 years of human breakthroughs from **2006 to 2046**, explicitly distinguishing verified historical milestones (**2006–2025**) from creative fictional scenarios (**2026–2046**).

---

## Architecture

- **`/frontend`**: Angular 20 (standalone components, Signals, lazy-friendly routing), TypeScript, Tailwind CSS v4, Lucide icons, custom SVG impact charts.
- **`/backend`**: Java 21 / Spring Boot 3.4 modular monolith, Spring Security + JWT authentication, JPA / Hibernate, PostgreSQL (plus `h2` local/test profile).
- **`docker-compose.yml`**: PostgreSQL 16 database (`humanity2046`, mapped to host port `5433` to avoid colliding with any local Windows PostgreSQL on `5432`).

---

## Quick Start

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Start Backend (`/backend`)
*(Requires Java 21+ / JDK 24 in `JAVA_HOME`. If running without Docker PostgreSQL, pass `--spring.profiles.active=h2`)*
```bash
cd backend
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`.

### 3. Start Frontend (`/frontend`)
```bash
cd frontend
npm install
npm start
```
Frontend runs on `http://localhost:4200` (with `/api` proxied to `http://localhost:8080`).

---

## Demo Accounts

- **Visitor Account**: `visitor@humanity2046.org` / `visitor2046`
- **Admin Curator Account**: `curator@humanity2046.org` / `curator2046`
