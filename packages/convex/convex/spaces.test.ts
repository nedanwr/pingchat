import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { expectError, setup, signUp } from "./test.setup";

test("the creator owns the Space and only members can read it", async () => {
  const t = setup();
  const ned = await signUp(t, "ned");
  const eve = await signUp(t, "eve");
  const spaceId = await ned.mutation(api.spaces.create, { name: " Home " });

  expect(await ned.query(api.spaces.list, {})).toMatchObject([{ _id: spaceId, name: "Home" }]);
  expect(await ned.query(api.spaces.get, { spaceId })).toMatchObject({
    name: "Home",
    members: [{ username: "ned" }],
  });

  expect(await eve.query(api.spaces.list, {})).toEqual([]);
  await expectError(eve.query(api.spaces.get, { spaceId }), "NOT_FOUND");
  await expectError(ned.mutation(api.spaces.create, { name: "  " }), "SPACE_NAME_INVALID");
});

test("only the owner renames, and only non-owners leave", async () => {
  const t = setup();
  const ned = await signUp(t, "ned");
  const bob = await signUp(t, "bob");
  const spaceId = await ned.mutation(api.spaces.create, { name: "Home" });
  const { code } = await ned.mutation(api.invites.create, { spaceId });
  await bob.mutation(api.invites.accept, { code });

  await expectError(bob.mutation(api.spaces.rename, { spaceId, name: "Mine" }), "FORBIDDEN");
  await ned.mutation(api.spaces.rename, { spaceId, name: "Den" });
  expect(await bob.query(api.spaces.get, { spaceId })).toMatchObject({ name: "Den" });

  await expectError(ned.mutation(api.spaces.leave, { spaceId }), "OWNER_CANNOT_LEAVE");
  await bob.mutation(api.spaces.leave, { spaceId });
  await expectError(bob.query(api.spaces.get, { spaceId }), "NOT_FOUND");
  expect(await ned.query(api.spaces.get, { spaceId })).toMatchObject({
    members: [{ username: "ned" }],
  });
});
