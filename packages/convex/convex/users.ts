import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { fail, requireAuthUser, trimmedName } from "./lib";

/** The signed-in user's profile, or null until they've onboarded. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await requireAuthUser(ctx);
    return await ctx.db
      .query("users")
      .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
      .unique();
  },
});

export const onboard = mutation({
  args: { username: v.string(), displayName: v.string() },
  handler: async (ctx, args) => {
    const authUser = await requireAuthUser(ctx);
    const existing = await ctx.db
      .query("users")
      .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
      .unique();
    if (existing) fail("ALREADY_ONBOARDED");
    if (!/^[a-z0-9_.]{3,32}$/.test(args.username)) fail("USERNAME_INVALID");
    const displayName = trimmedName(args.displayName, 32, "DISPLAY_NAME_INVALID");
    const taken = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
    if (taken) fail("USERNAME_TAKEN");
    return await ctx.db.insert("users", {
      authId: authUser._id,
      username: args.username,
      displayName,
    });
  },
});
