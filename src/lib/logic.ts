export type Urgency = "low" | "normal" | "high" | "urgent";
export type Status = "open" | "claimed" | "resolved";
export interface Ticket {
  _id: string; board: string; title: string; detail: string; requester: string;
  urgency: Urgency; status: Status; claimedBy?: string;
  createdAt: number; resolvedAt?: number;
}
const WEIGHT: Record<Urgency, number> = { low: 0, normal: 10, high: 30, urgent: 60 };
/** Priority grows with urgency and waiting time (1 point per minute waited, capped). */
export function priorityScore(t: Ticket, now: number): number {
  if (t.status === "resolved") return -1;
  const waitedMin = Math.max(0, (now - t.createdAt) / 60000);
  return WEIGHT[t.urgency] + Math.min(waitedMin, 90) + (t.status === "claimed" ? -5 : 0);
}
export function sortTickets(tickets: Ticket[], now: number): Ticket[] {
  return [...tickets].sort((a, b) =>
    priorityScore(b, now) - priorityScore(a, now) || a.createdAt - b.createdAt);
}
export interface Stats { open: number; claimed: number; resolved: number; avgWaitMin: number | null; }
export function computeStats(tickets: Ticket[], now: number): Stats {
  const open = tickets.filter(t => t.status === "open").length;
  const claimed = tickets.filter(t => t.status === "claimed").length;
  const resolvedList = tickets.filter(t => t.status === "resolved");
  const waits = tickets.filter(t => t.status !== "resolved").map(t => (now - t.createdAt) / 60000);
  return { open, claimed, resolved: resolvedList.length,
    avgWaitMin: waits.length ? Math.round((waits.reduce((a, b) => a + b, 0) / waits.length) * 10) / 10 : null };
}
export function validateTicketInput(title: string, requester: string): string | null {
  if (!title.trim()) return "Give the request a short title.";
  if (title.trim().length > 120) return "Title must be 120 characters or less.";
  if (!requester.trim()) return "Add your display name so a helper can find you.";
  return null;
}
export function normalizeBoard(raw: string): string {
  const b = raw.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  return b || "demo";
}
