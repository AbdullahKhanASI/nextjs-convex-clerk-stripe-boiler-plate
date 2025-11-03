import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"]),

  subscriptions: defineTable({
    userId: v.id("users"),
    clerkId: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("inactive"),
      v.literal("cancelled"),
      v.literal("trialing")
    ),
    plan: v.string(), // e.g., "free", "pro", "enterprise"
    currentPeriodEnd: v.optional(v.number()),
    billingProviderId: v.optional(v.string()), // External billing provider subscription ID
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user_id", ["userId"])
    .index("by_clerk_id", ["clerkId"])
    .index("by_billing_provider_id", ["billingProviderId"]),
});

