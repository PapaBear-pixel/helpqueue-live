import * as Sentry from "@sentry/react";

let enabled = false;
/** Sentry (Build Break partner) error monitoring. Active only when a public DSN is configured. */
export function initSentry(): boolean {
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
  if (!dsn) return false;
  Sentry.init({ dsn, tracesSampleRate: 0.2, environment: import.meta.env.MODE });
  enabled = true;
  return true;
}
export function sentryEnabled(): boolean { return enabled; }
/** Returns true only if the report was actually sent to Sentry. */
export function captureGlitch(message: string, board: string): boolean {
  if (!enabled) return false;
  Sentry.captureMessage(message, { level: "warning", tags: { board, source: "helpqueue-glitch-button" } });
  return true;
}
