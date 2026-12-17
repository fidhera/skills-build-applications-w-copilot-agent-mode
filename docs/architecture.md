# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep UI components, routes, and Bootstrap layouts in `octofit-tracker/frontend/src` decoupled from direct database logic, routing all backend calls through the shared API client using relative `/api` paths (with `VITE_API_BASE_URL` fallback) and rendering loading, empty, error, and populated states driven by API responses.
- Logic tier decision: Keep Express route handlers thin and delegate domain validation, ID format/existence checks, score aggregation, and recommendation rules to dedicated service modules under `octofit-tracker/backend/src`, returning explicit `400`/`404` responses rather than letting invalid IDs or missing records trigger `500` cast/unhandled errors.
- Data tier decision: Define strongly typed Mongoose schemas and indexes in `octofit-tracker/backend/src/models` for users, teams, and activities, and maintain idempotent representative seed data in `octofit-tracker/backend/src/scripts/seed.ts` connected to MongoDB on port `27017`.
- Activity tracking approach: Implement `GET /api/activities` to return persisted activity records and `POST /api/activities` to validate `userId`, `teamId`, `type`, and `minutes`, verify both `userId` and `teamId` are valid ObjectIds referencing existing user and team documents (returning `400`/`404` otherwise), compute `points` and `occurredAt` server-side, and persist `user`, `team`, `type`, `minutes`, `points`, and `occurredAt`.
- Team management approach: Implement `GET /api/teams` and `POST /api/teams` to return and create teams along with their member lists while preserving `name` and `mascot` fields, and return HTTP `400` when `name` is missing or blank.
- Leaderboard approach: Implement `GET /api/leaderboard` to aggregate activity `points` per team across recorded activities, sort teams descending by `totalPoints`, and assign sequential 1-based `rank` values (`1`, `2`, `3`, ...).
- Workout suggestions approach: Implement `GET /api/workouts/suggestions/:userEmail` to look up the user by email (returning `404` when not found), inspect their recorded goal and recent activity history, and return tailored workout suggestions whose first item's `focus` aligns with the user's goal/recent activity along with a clear `reason`.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — A failure indicates Mongoose schema constraints, model validation/relations, or seed data behavior in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` do not yet match the data contract or MongoDB is not running.
- API command: `npm run test:api --prefix octofit-tracker/backend` — A failure indicates Express routes, request payload validation, `4xx` error handling (such as invalid IDs, missing team name, or unknown user email), points calculation, leaderboard ranking, or workout suggestion logic in `octofit-tracker/backend/src` is incomplete or incorrect.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — A failure indicates React routes, views, user interactions, or shared API client handling in `octofit-tracker/frontend/src` do not satisfy the expected UI/contract tests.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — A failure indicates TypeScript compilation errors, type mismatches, or missing imports in the backend codebase.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — A failure indicates TypeScript/Vite bundling errors, broken imports, or JSX/asset issues in the frontend codebase.