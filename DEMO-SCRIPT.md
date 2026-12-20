# Demo script — HelpQueue Live (under 2 minutes)

Only record after the live deployment works (badge: "Live on Convex").
Record the real app, two browser windows side by side to prove realtime.
No location mention. Do not claim users or traction.

- **0:00–0:15** — "HelpQueue Live is a realtime help queue for office hours and
  support desks, built with Convex and Sentry for Build Break." Show the board.
- **0:15–0:40** — In window A, add a request: title, detail, urgency High.
  It appears instantly in window B without refreshing (Convex `useQuery`).
- **0:40–1:05** — In window B, set a display name and Claim it. Window A updates
  to "claimed" with the helper name. Point out the priority ordering and stats.
- **1:05–1:25** — Resolve it; stats update live. Reopen it to show it returns to open.
- **1:25–1:45** — Click "Report a glitch": logged in Convex and sent to Sentry
  (show the Sentry issue if the DSN is configured; if not, say so honestly).
- **1:45–2:00** — Show `convex/schema.ts` + `convex/tickets.ts` briefly and close:
  "Convex holds the realtime queue; Sentry watches for errors. That's HelpQueue Live."
