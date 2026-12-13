import { expect, it } from "vitest";
import { inviteSearch, deviceName } from "./session";
it("accepts only invite codes for the return trip", () => {
  const invite = "abc_DEF-12345678";
  expect(inviteSearch({ invite }).invite).toBe(invite);
  for (const value of ["//example.org", "https://example.org", "../app", [invite]])
    expect(inviteSearch({ invite: value }).invite).toBeUndefined();
});
it("recognizes overlapping browser and platform identifiers", () => {
  expect(deviceName("Windows Chrome/120 Safari/537 Edg/120")).toBe("Edge on Windows");
  expect(deviceName("Linux Android Chrome/120 Safari/537")).toBe("Chrome on Android");
});
