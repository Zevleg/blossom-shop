# Theoretical questions

## 1. How would you implement the Repository pattern in this project?

A repository hides how aggregates are stored behind a collection-like interface expressed in domain terms, so services
depend on *what* is needed ("orders of this user") and not *how* it is fetched.

In this project I use **Spring Data JPA interfaces** as the implementation of the pattern:

- One repository per aggregate root: `UserRepository`, `ProductRepository`, `OrderRepository`. `OrderItem` has none because it is only reachable
  through `Order` (cascade + orphan removal), which keeps the aggregate boundary honest.
- Interfaces extend `JpaRepository`; Spring generates the implementation. Query intent is in the method name
  (`findByIdAndUserId`) or in an explicit `@Query` (`findDistinctCategories`).
- Dynamic search (name + category + price range, all optional) uses `JpaSpecificationExecutor` with composable `Specification`s, so one repository method
  covers every filter combination without a combinatorial explosion of finder methods.
- Services (`OrderService`, `ProductService`) are the only callers; controllers never touch repositories, and entities don't leave the service
  layer (DTO records are returned).
- Authorization-sensitive reads are expressed in the repository itself (`findByIdAndUserId`), so "someone else's order" is simply "not found".
- Tests: `@Mock` the repository in unit tests (`UserServiceTest`) and use the real one against H2 in integration tests.

If the persistence technology had to be isolated further (hexagonal style), I would declare a domain-owned interface (`OrderRepository` as a plain
interface in the domain package) and have a JPA adapter implement it. I did not do it here because it adds indirection with no second implementation to justify it.

## 2. Differences between JPA and Hibernate, and when to use each

- **JPA (Jakarta Persistence)** is a *specification*: annotations (`@Entity`, `@OneToMany`…), the `EntityManager` API and JPQL. It is an interface/contract and does nothing alone.
- **Hibernate** is the most popular *implementation* of that spec (also used by Spring Boot by default) and adds its own features beyond it:
  `@BatchSize`, `@CreationTimestamp`, filters, natural IDs, multi-tenancy, the `StatelessSession`, better bulk/ID-generation options, and extra dialect support.

When to use which:

- **Code against JPA** by default (`jakarta.persistence.*`, `EntityManager`, Spring Data repositories): portable, standard, easier to reason about, and what most developers know.
- **Reach for Hibernate-specific APIs** when the spec has no equivalent and the value is real: here I use `@CreationTimestamp`, the Hibernate proxy API for a
  proxy-safe `equals`, and the `default_batch_fetch_size` property to avoid N+1 queries when loading order items. Isolating them to a few places keeps the
  lock-in small. Also use Hibernate directly for things like `StatelessSession` for massive batch imports.
- Switching to a different JPA provider (EclipseLink) is rare in practice; the real cost of Hibernate-specific code is usually small and acceptable.

## 3. What advantages does React offer compared to other frontend frameworks?

- **Component model + declarative UI**: UI = f(state). Small, composable, testable components (here each page is built from reusable pieces such as `QuantityStepper`).
- **Ecosystem and hiring pool**: the largest set of libraries (MUI, Redux Toolkit, React Router, React Hook Form, Testing Library) and community answers; it is easy to find developers.
- **Flexibility**: it is a view library, not an opinionated framework, so I can choose the routing, state and form solutions that fit (Angular ships everything; Vue sits in between).
  The trade-off is more decisions, and the need for conventions.
- **Performance model**: the reconciler, concurrent rendering, transitions and Suspense help keep UIs responsive; React 19 adds Actions and better async primitives.
- **Reach**: the same mental model extends to mobile (React Native) and server rendering (Next.js, React Server Components).
- **Strong TypeScript and testing story**: with typed props and Testing Library you test behavior as users see it.

Honest trade-offs: hooks have pitfalls (stale closures, effect dependencies), there is no built-in structure, and Svelte/Solid can be faster or less verbose. React is the pragmatic, low-risk choice for a team product.

## 4. How would you organize your time over 2 days to deliver this assignment?

**Day 1 – backend and foundations (~8h)**
1. (0.5h) Read the requirements, list acceptance criteria, decide stack and structure, create the repo and skeleton (Spring Initializr, Vite).
2. (1.5h) Domain model and Flyway migration: User, Product (inheritance), Order/OrderItem.
3. (1.5h) Security: registration, login, JWT, roles, problem+json errors.
4. (2h) Products (CRUD + search with Specifications) and orders (creation with stock rules, history).
5. (2h) Tests alongside each feature (unit + MockMvc), reaching the 80% coverage gate; Swagger annotations.
6. (0.5h) Seed data and a first Docker/compose pass.

**Day 2 – frontend, polish, docs (~8h)**
1. (1h) App shell: theme, routing, Redux store (auth, cart), API client with token handling.
2. (2.5h) Screens: login/register with validation, product list with filters, detail, cart, order history; loading/error/empty states.
3. (1.5h) Frontend tests (slices, schemas, key flows).
4. (1h) Responsive polish and accessibility pass; end-to-end run of the whole flow.
5. (1.5h) README, theory answers, screenshots/demo video, final cleanup and a fresh-clone run-through.
6. (0.5h) Buffer for the unexpected.

Principles: build **vertical slices** (backend + test first, then UI) so something works end to end early; keep a "must / should / nice" list
(must: all required features; should: tests, docs; nice: Docker, Swagger, extras) and cut from the bottom if time slips; commit small and often; leave the last hour for verification, not new features.
