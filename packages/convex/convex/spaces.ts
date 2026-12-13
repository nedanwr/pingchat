import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { fail, requireMember, requireOwner, requireUser, trimmedName } from "./lib";

const SPACE_NAME_MAX = 100;

export const create = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const name = trimmedName(args.name, SPACE_NAME_MAX, "SPACE_NAME_INVALID");
    const spaceId = await ctx.db.insert("spaces", { name, ownerId: user._id });
    await ctx.db.insert("members", { spaceId, userId: user._id, roleIds: [] });
    return spaceId;
  },
});

/** Spaces the signed-in user is a member of, in the order they joined. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const memberships = await ctx.db
      .query("members")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    return await Promise.all(
      memberships.map(async (m) => (await ctx.db.get("spaces", m.spaceId))!),
    );
  },
});

export const get = query({
  args: { spaceId: v.id("spaces") },
  handler: async (ctx, args) => {
    const { space } = await requireMember(ctx, args.spaceId);
    const memberships = await ctx.db
      .query("members")
      .withIndex("by_space_and_user", (q) => q.eq("spaceId", space._id))
      .collect();
    const members = await Promise.all(
      memberships.map(async (m) => {
        const user = (await ctx.db.get("users", m.userId))!;
        return { userId: user._id, username: user.username, displayName: user.displayName };
      }),
    );
    return { ...space, members };
  },
});

export const rename = mutation({
  args: { spaceId: v.id("spaces"), name: v.string() },
  handler: async (ctx, args) => {
    await requireOwner(ctx, args.spaceId);
    const name = trimmedName(args.name, SPACE_NAME_MAX, "SPACE_NAME_INVALID");
    await ctx.db.patch("spaces", args.spaceId, { name });
  },
});

export const leave = mutation({
  args: { spaceId: v.id("spaces") },
  handler: async (ctx, args) => {
    const { user, member, space } = await requireMember(ctx, args.spaceId);
    if (space.ownerId === user._id) fail("OWNER_CANNOT_LEAVE");
    await ctx.db.delete("members", member._id);
  },
});
