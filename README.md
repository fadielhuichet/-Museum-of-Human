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

#### PostgreSQL authentication failures

The backend reads `DB_URL`, `DB_USER`, and `DB_PASSWORD`; Compose uses `DB_USER` and `DB_PASSWORD` for PostgreSQL, with matching defaults. If you have customized these values, make sure the backend's run configuration uses the same credentials as Compose; an old `DB_PASSWORD` in an IDE run configuration can override the default silently.

On Windows PowerShell, you can explicitly launch the backend with the local defaults from the repository root:
```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5433/humanity2046"
$env:DB_USER = "museum"
$env:DB_PASSWORD = "museum_secret"
Set-Location .\backend
mvn spring-boot:run
```

Changing `POSTGRES_PASSWORD` does not update a role in an already-initialized Docker volume. If the backend credentials are correct but PostgreSQL still rejects them, update the role password in the running container rather than deleting the volume:
```bash
docker compose exec -u postgres postgres psql -d humanity2046 -c "ALTER ROLE museum WITH PASSWORD 'museum_secret';"
```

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
