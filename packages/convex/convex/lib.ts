import { ConvexError } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { authComponent } from "./auth";

export function fail(code: string): never {
  throw new ConvexError({ code });
}

/** The signed-in Better Auth user, with a verified email. */
export async function requireAuthUser(ctx: QueryCtx) {
  const authUser = await authComponent.safeGetAuthUser(ctx);
  if (!authUser) fail("UNAUTHENTICATED");
  if (!authUser.emailVerified) fail("EMAIL_NOT_VERIFIED");
  return authUser;
}

/** The signed-in user's `users` row; throws if they haven't onboarded. */
export async function requireUser(ctx: QueryCtx) {
  const authUser = await requireAuthUser(ctx);
  const user = await ctx.db
    .query("users")
    .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
    .unique();
  if (!user) fail("NOT_ONBOARDED");
  return user;
}

/** Non-members get NOT_FOUND, so they can't tell whether the Space exists. */
export async function requireMember(ctx: QueryCtx, spaceId: Id<"spaces">) {
  const user = await requireUser(ctx);
  const member = await ctx.db
    .query("members")
    .withIndex("by_space_and_user", (q) => q.eq("spaceId", spaceId).eq("userId", user._id))
    .unique();
  if (!member) fail("NOT_FOUND");
  const space = (await ctx.db.get("spaces", spaceId))!;
  return { user, member, space };
}

export async function requireOwner(ctx: QueryCtx, spaceId: Id<"spaces">) {
  const access = await requireMember(ctx, spaceId);
  if (access.space.ownerId !== access.user._id) fail("FORBIDDEN");
  return access;
}

export function trimmedName(name: string, maxLength: number, code: string) {
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > maxLength) fail(code);
  return trimmed;
}
