import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const urgency = v.union(v.literal("low"), v.literal("normal"), v.literal("high"), v.literal("urgent"));

export const list = query({
  args: { board: v.string() },
  handler: async (ctx, args) =>
    ctx.db.query("tickets").withIndex("by_board", (q) => q.eq("board", args.board)).collect(),
});

export const create = mutation({
  args: { board: v.string(), title: v.string(), detail: v.string(), requester: v.string(), urgency },
  handler: async (ctx, args) => {
    const title = args.title.trim();
    if (!title || title.length > 120) throw new Error("Title must be 1-120 characters.");
    if (!args.requester.trim()) throw new Error("Display name is required.");
    return ctx.db.insert("tickets", {
      board: args.board, title, detail: args.detail.trim().slice(0, 1000),
      requester: args.requester.trim().slice(0, 60), urgency: args.urgency,
      status: "open", createdAt: Date.now(),
    });
  },
});

export const claim = mutation({
  args: { id: v.id("tickets"), helper: v.string() },
  handler: async (ctx, args) => {
    const t = await ctx.db.get(args.id);
    if (!t || t.status === "resolved") throw new Error("Ticket is not claimable.");
    await ctx.db.patch(args.id, { status: "claimed", claimedBy: args.helper.trim().slice(0, 60) || "Helper" });
  },
});

export const resolve = mutation({
  args: { id: v.id("tickets") },
  handler: async (ctx, args) => {
    const t = await ctx.db.get(args.id);
    if (!t) throw new Error("Ticket not found.");
    await ctx.db.patch(args.id, { status: "resolved", resolvedAt: Date.now() });
  },
});

export const reopen = mutation({
  args: { id: v.id("tickets") },
  handler: async (ctx, args) => {
    const t = await ctx.db.get(args.id);
    if (!t) throw new Error("Ticket not found.");
    await ctx.db.patch(args.id, { status: "open", claimedBy: undefined, resolvedAt: undefined });
  },
});

export const reportGlitch = mutation({
  args: { board: v.string(), message: v.string() },
  handler: async (ctx, args) =>
    ctx.db.insert("glitches", { board: args.board, message: args.message.trim().slice(0, 500), createdAt: Date.now() }),
});

export const glitchCount = query({
  args: { board: v.string() },
  handler: async (ctx, args) =>
    (await ctx.db.query("glitches").withIndex("by_board", (q) => q.eq("board", args.board)).collect()).length,
});
