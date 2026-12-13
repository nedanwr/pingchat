import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { expectError, setup, signIn, signUp } from "./test.setup";

test("onboarding creates the profile once", async () => {
  const t = setup();
  const as = await signIn(t);
  expect(await as.query(api.users.me, {})).toBeNull();

  await as.mutation(api.users.onboard, { username: "ned.a_1", displayName: "  Ned  " });
  expect(await as.query(api.users.me, {})).toMatchObject({
    username: "ned.a_1",
    displayName: "Ned",
  });
  await expectError(
    as.mutation(api.users.onboard, { username: "ned2", displayName: "Ned" }),
    "ALREADY_ONBOARDED",
  );
});

test("onboarding validates the username and display name", async () => {
  const t = setup();
  await signUp(t, "taken");
  const as = await signIn(t);
  for (const username of ["ab", "Upper", "has space", "a".repeat(33)]) {
    await expectError(
      as.mutation(api.users.onboard, { username, displayName: "X" }),
      "USERNAME_INVALID",
    );
  }
  await expectError(
    as.mutation(api.users.onboard, { username: "fine", displayName: "   " }),
    "DISPLAY_NAME_INVALID",
  );
  await expectError(
    as.mutation(api.users.onboard, { username: "taken", displayName: "X" }),
    "USERNAME_TAKEN",
  );
});

test("signed-out, unverified and not onboarded users are rejected", async () => {
  const t = setup();
  await expectError(t.query(api.users.me, {}), "UNAUTHENTICATED");
  await expectError(t.query(api.spaces.list, {}), "UNAUTHENTICATED");

  const unverified = await signIn(t, { emailVerified: false });
  await expectError(unverified.query(api.users.me, {}), "EMAIL_NOT_VERIFIED");

  const newcomer = await signIn(t);
  await expectError(newcomer.mutation(api.spaces.create, { name: "S" }), "NOT_ONBOARDED");
});

test("a session registers one device and refreshes it", async () => {
  const t = setup();
  const as = await signUp(t, "ned");
  const first = await as.mutation(api.devices.register, { name: "Firefox on Linux" });
  const again = await as.mutation(api.devices.register, { name: "Firefox on Linux" });
  expect(again).toEqual(first);

  const other = await signUp(t, "other");
  expect(await other.mutation(api.devices.register, { name: "Safari" })).not.toEqual(first);
});
