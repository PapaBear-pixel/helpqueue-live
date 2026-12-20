import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tickets: defineTable({
    board: v.string(),
    title: v.string(),
    detail: v.string(),
    requester: v.string(),
    urgency: v.union(v.literal("low"), v.literal("normal"), v.literal("high"), v.literal("urgent")),
    status: v.union(v.literal("open"), v.literal("claimed"), v.literal("resolved")),
    claimedBy: v.optional(v.string()),
    createdAt: v.number(),
    resolvedAt: v.optional(v.number()),
  })
    .index("by_board", ["board"])
    .index("by_board_status", ["board", "status"]),
  glitches: defineTable({
    board: v.string(),
    message: v.string(),
    createdAt: v.number(),
  }).index("by_board", ["board"]),
});
