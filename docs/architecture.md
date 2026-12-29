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

- Presentation tier decision: Implement React route pages for activities, teams, leaderboard, and workout suggestions. Use a shared API client for relative `/api` requests, and show loading, empty, and accessible error states consistently.
- Logic tier decision: Implement Express routes and services for all four capabilities. Validate request and identifier input before querying Mongoose and return deliberate 4xx responses instead of allowing cast or validation failures to become 500 responses.
- Data tier decision: Define Mongoose schemas for users, teams, activities, and workouts with required fields, valid ObjectId relationships, and default team membership arrays. Seed representative, idempotent records for all capabilities.
- Activity tracking approach: Accept `userId`, `teamId`, `type`, and `minutes`; verify that both ObjectIds are well formed and refer to existing records; calculate positive points and store `occurredAt` when creating an activity.
- Team management approach: Require `name`, preserve submitted `name` and `mascot`, and default missing `members` to an empty array. Reject teams without a name with `400`.
- Leaderboard approach: Aggregate activity points by team, sort totals from highest to lowest, and return `teamName`, `totalPoints`, and a sequential 1-based `rank`.
- Workout suggestions approach: Find the seeded user by email, determine a focus from the user's fitness goal or recent activity, and return matching workouts with a plain-language reason. Return a deliberate 4xx for unknown email addresses.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Result: 4 of 5 tests fail. The missing User, Team, Activity, and Workout required-field validation indicates the Mongoose schemas are incomplete; the seed/idempotency test currently passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Result: all 4 tests fail. Activity and team POST validation currently returns `501` instead of `400`; the leaderboard returns no entries despite activity records; workout suggestions select a strength workout for the endurance user. Implement the API contracts and verify validation, point aggregation/ranking, and user-specific workout matching.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Result: all 15 tests fail. Route pages do not render API data or request user-specific workout suggestions, and the four routes lack accessible loading status, meaningful empty states, and API-error alerts.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Result: passes (`tsc --noEmit`).
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Result: passes (`tsc --noEmit` and Vite production build).
