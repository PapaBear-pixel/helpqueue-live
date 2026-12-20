# Build log — HelpQueue Live (Build Break Week 1)

- **2026-12-20** Built realtime help queue: Convex schema/indexes/queries/mutations,
  realtime `useQuery` client, priority/stats logic with unit tests, Sentry
  glitch capture wired behind `VITE_SENTRY_DSN`.
- **2026-12-20** Deployed Convex functions to https://neat-jellyfish-359.convex.cloud,
  pushed public repo https://github.com/PapaBear-pixel/helpqueue-live, deployed
  frontend to GitHub Pages https://papabear-pixel.github.io/helpqueue-live/.
- **2026-12-20** Convex project claimed into Peter's free Convex account
  (temporary expiry removed; deployment name/URL unchanged).
- **2026-12-20** Sentry free React project created; public client DSN set in
  `.env.production` as `VITE_SENTRY_DSN`, frontend rebuilt/redeployed so the
  header badge reads "Sentry monitoring on" and "Report a glitch" sends
  `Sentry.captureMessage` (also logged in Convex). Partner stack: Convex + Sentry.
