/// <reference types="vite/client" />
import { register } from "@convex-dev/better-auth/test";
import { convexTest } from "convex-test";
import { expect } from "vitest";
import { api, components } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob(["./**/*.*s", "!./**/*.*.*s"]);

export function setup() {
  const t = convexTest(schema, modules);
  register(t);
  return t;
}

type Test = ReturnType<typeof setup>;

/** Creates a Better Auth user and session, and returns a client acting as them. */
export async function signIn(t: Test, { emailVerified = true } = {}) {
  const now = Date.now();
  const { userId, sessionId } = await t.run(async (ctx) => {
    const user = await ctx.runMutation(components.betterAuth.adapter.create, {
      input: {
        model: "user",
        data: {
          name: "Test",
          email: `${now}-${Math.random()}@example.com`,
          emailVerified,
          createdAt: now,
          updatedAt: now,
        },
      },
    });
    const session = await ctx.runMutation(components.betterAuth.adapter.create, {
      input: {
        model: "session",
        data: {
          userId: user._id,
          token: String(Math.random()),
          expiresAt: now + 60_000,
          createdAt: now,
          updatedAt: now,
        },
      },
    });
    return { userId: user._id as string, sessionId: session._id as string };
  });
  return t.withIdentity({ subject: userId, sessionId });
}

/** Signs in and onboards a user with the given username. */
export async function signUp(t: Test, username: string) {
  const as = await signIn(t);
  await as.mutation(api.users.onboard, { username, displayName: username });
  return as;
}

export async function expectError(promise: Promise<unknown>, code: string) {
  await expect(promise).rejects.toMatchObject({ data: { code } });
}
