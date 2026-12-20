import { describe, expect, it } from "vitest";
import { computeStats, normalizeBoard, priorityScore, sortTickets, validateTicketInput, type Ticket } from "../src/lib/logic";

const base: Ticket = { _id: "1", board: "demo", title: "t", detail: "", requester: "Ada",
  urgency: "normal", status: "open", createdAt: 0 };
const now = 30 * 60000;

describe("priority", () => {
  it("urgent outranks normal at same wait", () => {
    expect(priorityScore({ ...base, urgency: "urgent" }, now)).toBeGreaterThan(priorityScore(base, now));
  });
  it("waiting longer raises priority", () => {
    expect(priorityScore(base, now)).toBeGreaterThan(priorityScore(base, 0));
  });
  it("resolved sinks to bottom", () => {
    const list = sortTickets([{ ...base, _id: "r", status: "resolved", urgency: "urgent" }, base], now);
    expect(list[0]._id).toBe("1");
  });
});
describe("stats and validation", () => {
  it("counts by status and averages wait", () => {
    const s = computeStats([base, { ...base, _id: "2", status: "claimed" }, { ...base, _id: "3", status: "resolved" }], now);
    expect(s).toMatchObject({ open: 1, claimed: 1, resolved: 1, avgWaitMin: 30 });
  });
  it("rejects empty title and missing name", () => {
    expect(validateTicketInput(" ", "Ada")).toBeTruthy();
    expect(validateTicketInput("Help", " ")).toBeTruthy();
    expect(validateTicketInput("Help", "Ada")).toBeNull();
  });
  it("normalizes board codes", () => {
    expect(normalizeBoard(" My Board! ")).toBe("my-board");
    expect(normalizeBoard("!!!")).toBe("demo");
  });
});
