import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    // Better Auth user id
    authId: v.string(),
    username: v.string(),
    displayName: v.string(),
    avatarId: v.optional(v.id("_storage")),
  })
    .index("by_authId", ["authId"])
    .index("by_username", ["username"]),

  devices: defineTable({
    userId: v.id("users"),
    // Better Auth session id
    sessionId: v.string(),
    name: v.string(),
    identityKey: v.optional(v.bytes()), // Phase 3
    lastSeen: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_sessionId", ["sessionId"]),

  spaces: defineTable({
    name: v.string(),
    ownerId: v.id("users"),
    iconId: v.optional(v.id("_storage")),
  }),

  members: defineTable({
    spaceId: v.id("spaces"),
    userId: v.id("users"),
    roleIds: v.array(v.id("roles")),
  })
    .index("by_space_and_user", ["spaceId", "userId"])
    .index("by_user", ["userId"]),

  invites: defineTable({
    spaceId: v.id("spaces"),
    code: v.string(),
    createdBy: v.id("users"),
    expiresAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_space", ["spaceId"]),

  roles: defineTable({
    spaceId: v.id("spaces"),
    name: v.string(),
    permissions: v.int64(), // bitfield
    position: v.number(),
  }).index("by_space", ["spaceId"]),

  categories: defineTable({
    spaceId: v.id("spaces"),
    name: v.string(),
    position: v.number(),
  }).index("by_space", ["spaceId"]),

  channels: defineTable({
    spaceId: v.optional(v.id("spaces")), // absent = DM
    categoryId: v.optional(v.id("categories")),
    kind: v.union(
      v.literal("text"),
      v.literal("dm"),
      v.literal("group_dm"),
      v.literal("broadcast"),
    ),
    name: v.optional(v.string()),
    position: v.number(),
  }).index("by_space", ["spaceId"]),

  // DM and group-DM membership
  channelParticipants: defineTable({
    channelId: v.id("channels"),
    userId: v.id("users"),
  })
    .index("by_channel", ["channelId"])
    .index("by_user", ["userId"]),

  messages: defineTable({
    channelId: v.id("channels"),
    authorId: v.id("users"),
    deviceId: v.id("devices"),
    // Opaque: plaintext bytes until Phase 3, never parsed by the server
    ciphertext: v.bytes(),
    ciphersuiteId: v.number(), // 0 = none
    version: v.number(),
    replyTo: v.optional(v.id("messages")),
    mentions: v.array(v.id("users")),
    editedAt: v.optional(v.number()),
  }).index("by_channel", ["channelId"]),
});
