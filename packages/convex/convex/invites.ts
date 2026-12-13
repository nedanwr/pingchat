import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { fail, requireOwner, requireUser } from "./lib";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const create = mutation({
  args: { spaceId: v.id("spaces") },
  handler: async (ctx, args) => {
    const { user } = await requireOwner(ctx, args.spaceId);
    // 96 random bits, base64url-encoded to 16 characters
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    const code = btoa(String.fromCharCode(...bytes))
      .replaceAll("+", "-")
      .replaceAll("/", "_");
    const expiresAt = Date.now() + INVITE_TTL_MS;
    await ctx.db.insert("invites", { spaceId: args.spaceId, code, createdBy: user._id, expiresAt });
    return { code, expiresAt };
  },
});

/** Invites of a Space, including expired ones; revoked invites are deleted. */
export const list = query({
  args: { spaceId: v.id("spaces") },
  handler: async (ctx, args) => {
    await requireOwner(ctx, args.spaceId);
    const invites = await ctx.db
      .query("invites")
      .withIndex("by_space", (q) => q.eq("spaceId", args.spaceId))
      .collect();
    return invites.map(({ _id, code, expiresAt }) => ({ _id, code, expiresAt }));
  },
});

export const revoke = mutation({
  args: { inviteId: v.id("invites") },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const invite = await ctx.db.get("invites", args.inviteId);
    if (!invite) fail("NOT_FOUND");
    await requireOwner(ctx, invite.spaceId);
    await ctx.db.delete("invites", invite._id);
  },
});

/** Public: what an invite page shows. Null if the code doesn't exist. */
export const lookup = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const invite = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .unique();
    if (!invite) return null;
    const space = (await ctx.db.get("spaces", invite.spaceId))!;
    return { spaceName: space.name, valid: invite.expiresAt > Date.now() };
  },
});

/** Joins the invite's Space; a no-op for existing members. */
export const accept = mutation({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const invite = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .unique();
    if (!invite || invite.expiresAt <= Date.now()) fail("INVITE_INVALID");
    const member = await ctx.db
      .query("members")
      .withIndex("by_space_and_user", (q) => q.eq("spaceId", invite.spaceId).eq("userId", user._id))
      .unique();
    if (!member) {
      await ctx.db.insert("members", { spaceId: invite.spaceId, userId: user._id, roleIds: [] });
    }
    return invite.spaceId;
  },
});
