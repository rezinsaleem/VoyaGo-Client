# VoyaGo Client

[![CI](https://github.com/rezinsaleem/VoyaGo-Client/actions/workflows/ci.yml/badge.svg)](https://github.com/rezinsaleem/VoyaGo-Client/actions/workflows/ci.yml)

The VoyaGo web app, built with React 18, TypeScript and Vite. Passengers search for rides and book seats with Razorpay. Drivers publish rides on a Google Maps route. The two sides chat in real time. Admins manage users and rides and review ID verification.

It talks only to the [API Gateway](https://github.com/rezinsaleem/VoyaGo-ApiGateway), over REST and Socket.IO. The architecture, the full stack and the roadmap are documented in [VoyaGo-Infra](https://github.com/rezinsaleem/VoyaGo-Infra).

![Searching Kannur to Kochi, picking a ride and opening the booking page](docs/screenshots/demo.gif)

The design is a "lorry tailboard": enamel, marigold and vermilion paint, reflector tape, and Teko signwriter capitals, the way goods lorries on Indian highways are painted. The tokens and rules are in [DESIGN.md](DESIGN.md).

|                                                                           |                                                                     |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Landing page with the ride search](docs/screenshots/landing.png)        | ![Search results for Kannur to Kochi](docs/screenshots/results.png) |
| ![Ride page with driver, price and booking](docs/screenshots/booking.png) | ![Publish a ride: the five steps](docs/screenshots/publish.png)     |
| ![Real-time chat between rider and driver](docs/screenshots/chat.png)     | ![Admin dashboard](docs/screenshots/admin.png)                      |

![Landing, results and ride pages on a phone](docs/screenshots/mobile.png)

## Run locally

```bash
cp .env.example .env   # point VITE_BASE_URL at the gateway
npm install
npm run dev            # http://localhost:5173
```

To run the whole stack (gateway, services, MongoDB, Redis), see VoyaGo-Infra.

| Script                                  | What it does                        |
| --------------------------------------- | ----------------------------------- |
| `npm run dev`                           | Vite dev server                     |
| `npm run build` / `npm run preview`     | Type check and build / serve dist/  |
| `npm run typecheck` · `lint` · `format` | tsc, ESLint (no warnings), Prettier |
| `npm test`                              | Vitest suite (see below)            |

### Google Maps key

Search and the publish-ride wizard need a browser key in `VITE_GOOGLE_API` with these APIs enabled:

- **Maps JavaScript API**
- **Places API (New)**, or the legacy **Places API** on older keys (the app tries the new one first)
- **Directions API**, for route choice when publishing

Restrict the key to your HTTP referrers. Without a key the app still runs: place search falls back to a built-in list of Indian cities, so searching and booking work; the maps show a notice, and only the publish wizard's route step needs the key.

## How it's organised

```
src/
  api/          typed client for every gateway endpoint (one axios instance per area)
  service/redux user and admin sessions, publish-ride draft (persisted)
  context/      Socket.IO connection for chat
  components/   screens by area: User/, Admin/, maps/
  pages/        route entry points (each lazy-loaded)
  utils/        route guards, ride time helpers
```

Some design decisions:

- **Sessions.** Access and refresh tokens live in `api/tokens`, not in Redux. When several requests fail with 401 at once, the client sends one refresh and retries all of them with its result. If the refresh fails, or an admin token is rejected, the session ends cleanly through one handler. Session thunks change tokens and profile together, so the two can't drift apart.
- **Code splitting.** Every route is lazy-loaded. Google Maps loads only on the search and publish routes. Admin pages use a small in-house table instead of a UI kit. The entry bundle is about 127 kB gzipped.
- **Publish-ride wizard.** Each step writes to a persisted Redux draft. A reload mid-way keeps progress, a step opened out of order returns to the start, and the draft is cleared on publish or sign-out.
- **Accessibility.** Address search is a WAI-ARIA combobox. It supports keyboard navigation, announces the result count, and reports errors with `role="alert"`.

## Tests

```bash
npm test
```

Vitest with jsdom and Testing Library. The tests cover:

- **HTTP layer:** single-flight token refresh under concurrent 401s, retry limits, session expiry for users and admins, and error messages.
- **Sessions:** tokens are kept out of Redux, and sign-out clears the ride draft.
- **Publish-ride draft:** request building and price suggestion.
- **Ride times:** the different time formats browsers produce, and arrivals after midnight.
- **Address combobox:** debouncing, arrow keys and Enter, Escape, error alerts, and the no-key fallback.

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs the following on every push and pull request:

- format check
- lint
- type check
- tests
- build
- Docker image build

## Docker

The image builds the static app and serves it with nginx. Vite inlines `VITE_*` values at build time, so they are passed as build args:

```bash
docker build -t voyago-client \
  --build-arg VITE_BASE_URL=https://api.example.com/api \
  --build-arg VITE_SOCKET_BASE_URL=https://api.example.com \
  --build-arg VITE_GOOGLE_API=... .
```
