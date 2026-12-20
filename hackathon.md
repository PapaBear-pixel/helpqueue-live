# Hackathon log

- **Project:** HelpQueue Live
- **Event:** Build Break
- **What it does:** Realtime help queue for office hours and support desks, sorted by urgency and waiting time.
- **Live app:** https://papabear-pixel.github.io/helpqueue-live/
- **Repo:** https://github.com/PapaBear-pixel/helpqueue-live
- **Frontend:** GitHub Pages (gh-pages branch)
- **Convex deployment:** https://neat-jellyfish-359.convex.cloud (claimed into Peter's free Convex account 2026-12-20)
- **Components:** none
- **Partner stack:** convex, sentry
- **Convex features:** schema, indexes, queries, mutations, realtime queries
- **Auth:** none
- **AI models:** none
- **Started:** 2026-12-20T06:12:00Z
- **Last updated:** 2026-12-20T06:20:06Z

## Partner evidence

- **Convex:** schema with indexes, queries and mutations, realtime useQuery in the client (`convex/schema.ts`, `convex/tickets.ts`, `src/App.tsx`, `src/main.tsx`)
- **Sentry:** error/glitch capture live in deployed build, public client DSN via `VITE_SENTRY_DSN` in `.env.production`, badge "Sentry monitoring on" (`src/sentry.ts`, `src/App.tsx`)

## Log

### 2026-12-20 - working tree

Built HelpQueue Live locally for Build Break Week 1: Convex schema, ticket
queries/mutations and realtime client, Sentry glitch capture wired but off
until a DSN is set, priority/stats logic with unit tests, and a clearly
labelled local demo mode for use before deployment. Not deployed, no public
repo and no submission yet. Convex features: schema, indexes, queries,
mutations, realtime queries (`convex/schema.ts`, `convex/tickets.ts`, `src/App.tsx`).

### 2026-12-20 - deployed

Provisioned a temporary Convex project via the anonymous agent flow
(https://convex.dev/auth.md), pushed functions with `npx convex deploy` to
https://neat-jellyfish-359.convex.cloud, smoke-tested live list/create/resolve
mutations, pushed the public repo and deployed the frontend to GitHub Pages at
https://papabear-pixel.github.io/helpqueue-live/. Sentry DSN still pending, so
Sentry capture is wired but not active in the deployed build. Convex project
claim into a free account still pending; temporary deployment stops after 1 day
unclaimed and is deleted 2026-12-25.

### 2026-12-20 - Convex claimed + Sentry live

Convex project claimed into Peter's free account (expiry removed). Sentry free
React project created; public DSN configured, frontend rebuilt and redeployed
to GitHub Pages with Convex URL + Sentry DSN; badge reads "Sentry monitoring on".
Partner stack Convex + Sentry both live. See BUILD_LOG.md.
