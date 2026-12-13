import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { expectError, setup, signUp } from "./test.setup";

async function spaceWithInvite() {
  const t = setup();
  const ned = await signUp(t, "ned");
  const spaceId = await ned.mutation(api.spaces.create, { name: "Home" });
  const { code } = await ned.mutation(api.invites.create, { spaceId });
  return { t, ned, spaceId, code };
}

test("a signed-in user joins through an invite, once", async () => {
  const { t, ned, spaceId, code } = await spaceWithInvite();
  expect(await t.query(api.invites.lookup, { code })).toEqual({ spaceName: "Home", valid: true });
  await expectError(t.mutation(api.invites.accept, { code }), "UNAUTHENTICATED");

  const bob = await signUp(t, "bob");
  expect(await bob.mutation(api.invites.accept, { code })).toEqual(spaceId);
  expect(await bob.mutation(api.invites.accept, { code })).toEqual(spaceId);
  expect((await ned.query(api.spaces.get, { spaceId })).members).toHaveLength(2);
});

test("only the owner creates, lists and revokes invites", async () => {
  const { t, ned, spaceId, code } = await spaceWithInvite();
  const bob = await signUp(t, "bob");
  const eve = await signUp(t, "eve");
  await bob.mutation(api.invites.accept, { code });
  const [invite] = await ned.query(api.invites.list, { spaceId });

  await expectError(bob.mutation(api.invites.create, { spaceId }), "FORBIDDEN");
  await expectError(bob.query(api.invites.list, { spaceId }), "FORBIDDEN");
  await expectError(bob.mutation(api.invites.revoke, { inviteId: invite._id }), "FORBIDDEN");
  await expectError(eve.mutation(api.invites.create, { spaceId }), "NOT_FOUND");
  await expectError(eve.mutation(api.invites.revoke, { inviteId: invite._id }), "NOT_FOUND");
});

test("revoked and expired invites can't be used", async () => {
  const { t, ned, spaceId, code } = await spaceWithInvite();
  const bob = await signUp(t, "bob");

  const [invite] = await ned.query(api.invites.list, { spaceId });
  await ned.mutation(api.invites.revoke, { inviteId: invite._id });
  expect(await t.query(api.invites.lookup, { code })).toBeNull();
  await expectError(bob.mutation(api.invites.accept, { code }), "INVITE_INVALID");

  const expired = await ned.mutation(api.invites.create, { spaceId });
  const [expiredInvite] = await ned.query(api.invites.list, { spaceId });
  await t.run((ctx) => ctx.db.patch("invites", expiredInvite._id, { expiresAt: Date.now() }));
  expect(await t.query(api.invites.lookup, { code: expired.code })).toEqual({
    spaceName: "Home",
    valid: false,
  });
  await expectError(bob.mutation(api.invites.accept, { code: expired.code }), "INVITE_INVALID");
});
