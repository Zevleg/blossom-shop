# Blossom Shop

Full-stack e-commerce app: **Spring Boot 4 + PostgreSQL** API and **React 19 + TypeScript** SPA.

| | Stack |
|---|---|
| Backend | Java 21, Spring Boot 4.2, Spring Data JPA (Hibernate 7), Flyway, Spring Security resource server (JWT/HS256), springdoc OpenAPI 3, JaCoCo |
| Frontend | React 19, TypeScript, Vite 8, Redux Toolkit, React Router 7, Material UI 9, axios, react-hook-form + zod, Vitest + Testing Library |
| Infra | PostgreSQL 17, Docker / docker compose, nginx |

## Run it

### Option A – Docker (everything)

```bash
cp .env.example .env        # set DB_PASSWORD and a 32+ char JWT_SECRET
docker compose up --build
```

- App: http://localhost:3000 (nginx serves the SPA and proxies `/api` to the backend)
- API: http://localhost:8080 · Swagger UI: http://localhost:8080/swagger-ui.html

### Option B – Local development

Backend (needs JDK 21; the Maven wrapper is included):

```bash
cd backend
# with PostgreSQL (defaults: localhost:5432, db/user/password "blossom", override via DB_URL/DB_USER/DB_PASSWORD)
./mvnw spring-boot:run
# or without PostgreSQL, using an in-memory H2 database
SPRING_PROFILES_ACTIVE=h2 ./mvnw spring-boot:run      # PowerShell: $env:SPRING_PROFILES_ACTIVE="h2"
```

Frontend (Node 20+):

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173, proxies /api to localhost:8080
```

On an empty database the API seeds a demo catalog (14 products) and an admin user
`admin@blossom.com` / `Admin12345` (disable with `SEED_ENABLED=false`, change with `SEED_ADMIN_*`).
Admins can create/update/delete products through the API (Swagger UI); regular users register from the UI.

### Tests

```bash
cd backend  && ./mvnw verify          # 52 tests; fails the build below 80% line coverage (JaCoCo) – currently ~97%
cd frontend && npm test               # 62 tests (Vitest + React Testing Library); npm run test:coverage for coverage
```

Backend integration tests use MockMvc against the full context and an in-memory H2 database in PostgreSQL mode
(the same Flyway migration runs in both). The JaCoCo report is in `backend/target/site/jacoco/index.html`.

## API

Interactive docs: **`/swagger-ui.html`** (OpenAPI JSON at `/v3/api-docs`). Base path `/api/v1`. Errors follow RFC 9457 (`application/problem+json`);
validation errors add an `errors` map `{field: message}`.

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | public | Create a user, returns JWT + user |
| POST | `/auth/login` | public | Validate credentials, returns JWT + user |
| GET | `/products` | public | Search: `name` (contains, case-insensitive), `category`, `minPrice`, `maxPrice`, plus `page`, `size`, `sort` (`name`, `price`, `category`, `createdAt`) |
| GET | `/products/categories` | public | Distinct categories (for the filter dropdown) |
| GET | `/products/{id}` | public | Product detail |
| POST | `/products` | ADMIN | Create (`type`: `PHYSICAL` needs `stock`; `DIGITAL` needs `downloadUrl`) |
| PUT | `/products/{id}` | ADMIN | Update (type cannot change) |
| DELETE | `/products/{id}` | ADMIN | Delete (409 if the product is in an order) |
| POST | `/orders` | USER | Create an order: `{"items":[{"productId":1,"quantity":2}]}` |
| GET | `/orders` | USER | Own order history, newest first, paged |
| GET | `/orders/{id}` | USER | One of the caller's orders (404 for others' orders) |

Send the token as `Authorization: Bearer <jwt>`.

## Design decisions

**Domain model.** `User` 1—* `Order` 1—* `OrderItem` *—1 `Product`. The many-to-many "an order contains products" is modelled with an
`OrderItem` entity because it carries data (quantity and a **price snapshot**, so later price changes don't rewrite history).
Inheritance appears twice: `BaseEntity` (`@MappedSuperclass`: id, `createdAt`, proxy-safe `equals/hashCode`) and
`Product` → `PhysicalProduct` / `DigitalProduct` (`SINGLE_TABLE`, discriminator column). Polymorphism is used for behavior, not just data:
`Product.reserve(qty)` decrements stock for physical goods and is a no-op for digital ones, so `Order.addItem` has no `if (type == …)`.

**Architecture.** Package-by-feature (`user`, `product`, `order`) with controller → service → repository inside each, DTO records at the edge
(entities never leave the service layer), and cross-cutting code in `security`, `common` and `config`. Constructor injection everywhere.
Search uses JPA `Specification`s composed from the filters (LIKE wildcards in user input are escaped; sort fields are whitelisted).

**Security.** Stateless JWT using Spring Security's own OAuth2 resource server (Nimbus) instead of a hand-written filter: signature, expiry and issuer
are validated by the framework; roles travel in the token. Passwords use the delegating `PasswordEncoder` (bcrypt). Login returns the same error for
unknown email and wrong password. Product writes are restricted to `ADMIN`; order endpoints only ever touch the caller's own data (user id comes
from the token, never the request). 401/403 are returned as problem+json.

**Consistency.** Stock is protected by optimistic locking (`@Version` on `Product`) → a concurrent oversell results in a 409, not a wrong count. Order
creation is a single transaction. Schema is owned by Flyway; Hibernate only validates (`ddl-auto=validate`).

**Frontend.** Redux Toolkit holds *client* state (session, cart), both persisted to localStorage (session dropped when expired). Server data
(products, orders) is fetched with a small `useFetch` hook that aborts stale requests and exposes loading/error/retry. Product filters live in the
URL query string, so searches are shareable and survive refresh. Forms use react-hook-form + zod; a 401 from the API logs the user out. The cart
respects stock limits client-side, and the server stays the source of truth.

## Challenges and trade-offs

- **Spring Boot 4 / Jackson 3 / MUI 9 / TypeScript 7** are very new: package moves (`tools.jackson`, split test modules) and removed `Stack` system props had to be handled.
- **No Docker/Testcontainers in my environment**, so integration tests run on H2 in PostgreSQL mode with the same Flyway script. With Docker available,
  swapping in Testcontainers PostgreSQL is a small change and would be the next step. The Dockerfiles/compose were written but **not executed**
  here; the layered-jar extraction step and the full API/UI flow were verified locally (H2 profile).
- **Product deletion** is blocked when a product was ordered (FK → 409). A soft-delete (`active` flag) would be the production answer.
- **Order status** is only `PLACED`; there is no payment, cancellation or admin UI for products (admin works through the API).
- The default `JWT_SECRET` in `application.yaml` is for local development only; Docker compose refuses to start without one.
- No screenshots/demo video are included: the browser automation extension was not connected when I tried to record the flow.

## Theoretical questions

See [`docs/THEORY.md`](docs/THEORY.md).
