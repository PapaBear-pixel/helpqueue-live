# HelpQueue Live

A realtime help queue for office hours, study groups and support desks. Share a board
code, and everyone sees requests, claims and resolutions update live — sorted by a
priority score that combines urgency with how long someone has been waiting.

Built for **Build Break Week 1** with **Convex** (realtime database, queries and
mutations) and **Sentry** (error/glitch monitoring, a Build Break partner).

## What it does

- Create help requests with a title, detail and urgency on a shared board.
- Helpers claim and resolve requests; resolved requests can be reopened.
- Live stats: open, being helped, resolved, average wait.
- "Report a glitch" logs the report in Convex and, when a Sentry DSN is configured,
  also sends it to Sentry (`Sentry.captureMessage`).
- No account needed to use a board — display names only.

## Honest status

- **Live:** https://papabear-pixel.github.io/helpqueue-live/ (GitHub Pages)
- **Repo:** https://github.com/PapaBear-pixel/helpqueue-live
- **Convex deployment:** https://neat-jellyfish-359.convex.cloud — claimed into
  Peter's free Convex account on 2026-12-20 (temporary expiry removed).
- Tests and production build pass (see below).
- **Sentry is live** in the deployed build: public client DSN set via
  `VITE_SENTRY_DSN` in `.env.production`, header badge reads
  "Sentry monitoring on", and "Report a glitch" sends `Sentry.captureMessage`
  as well as logging in Convex.

## Run locally

```bash
npm install
npm test          # unit tests for priority/stats/validation logic
npm run dev       # local demo mode (no Convex URL set)
```

## How it was deployed (20 Dec 2026)

Backend provisioned via the Convex anonymous agent flow (https://convex.dev/auth.md):
temporary project `agent-project-7e9757e5`, dev deployment `neat-jellyfish-359`,
functions pushed with `npx convex deploy`. Frontend built with
`VITE_CONVEX_URL=https://neat-jellyfish-359.convex.cloud` and
`VITE_BASE=/helpqueue-live/`, published to GitHub Pages from the `gh-pages` branch.

Convex project claimed 2026-12-20. Sentry free React project created and
frontend rebuilt/redeployed with `VITE_SENTRY_DSN` set (public client DSN in
`.env.production`); badge verified "Sentry monitoring on" in the live build.

## Run it yourself (free tiers, no paid services)

1. Create/sign in to a free Convex account, then from this folder:
   ```bash
   npx convex dev
   ```
   This logs you in, creates a dev deployment, regenerates `convex/_generated/`
   (the checked-in files there are placeholders so the repo typechecks first),
   and writes `VITE_CONVEX_URL` to `.env.local`.
2. For production: `npx convex deploy`, and note the production deployment URL.
3. Create a free Sentry project (React), copy its public DSN, and set
   `VITE_SENTRY_DSN` alongside `VITE_CONVEX_URL` in your host's env vars.
4. Deploy the frontend to any free static host (e.g. Vercel/Netlify) with those two
   env vars set, then rebuild. Verify the header badge reads
   "Live on Convex" and "Sentry monitoring on".
5. Update `hackathon.md` with the live URL, repo URL and Convex deployment URL.

## Where Convex and Sentry are used

- `convex/schema.ts` — `tickets` and `glitches` tables with board indexes.
- `convex/tickets.ts` — `list` query; `create`/`claim`/`resolve`/`reopen`/
  `reportGlitch` mutations; `glitchCount` query. All args validated with `convex/values`.
- `src/App.tsx` — `useQuery` (realtime subscription) and `useMutation` from `convex/react`.
- `src/main.tsx` — `ConvexProvider` + `ConvexReactClient`.
- `src/sentry.ts` — `Sentry.init` (only with a DSN) and `Sentry.captureMessage`.
- `src/lib/logic.ts` — pure priority/stats/validation logic, unit-tested in `tests/`.
