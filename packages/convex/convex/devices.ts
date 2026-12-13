import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireUser, trimmedName } from "./lib";

/** Creates or refreshes the device row for the current session. */
export const register = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const name = trimmedName(args.name, 64, "DEVICE_NAME_INVALID");
    // requireUser has validated this session.
    const sessionId = (await ctx.auth.getUserIdentity())!.sessionId as string;
    const device = await ctx.db
      .query("devices")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", sessionId))
      .unique();
    if (device) {
      await ctx.db.patch("devices", device._id, { name, lastSeen: Date.now() });
      return device._id;
    }
    return await ctx.db.insert("devices", {
      userId: user._id,
      sessionId,
      name,
      lastSeen: Date.now(),
    });
  },
});
