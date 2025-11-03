import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Get user's subscription by Clerk ID
 */
export const getUserSubscription = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .order("desc")
      .first();
    return subscription;
  },
});

/**
 * Get subscription by user ID
 */
export const getSubscriptionByUserId = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_user_id", (q) => q.eq("userId", args.userId))
      .order("desc")
      .first();
    return subscription;
  },
});

/**
 * Update subscription status
 */
export const updateSubscription = mutation({
  args: {
    clerkId: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("inactive"),
      v.literal("cancelled"),
      v.literal("trialing")
    ),
    plan: v.optional(v.string()),
    currentPeriodEnd: v.optional(v.number()),
    billingProviderId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const subscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .order("desc")
      .first();

    if (!subscription) {
      throw new Error("Subscription not found");
    }

    await ctx.db.patch(subscription._id, {
      status: args.status,
      ...(args.plan && { plan: args.plan }),
      ...(args.currentPeriodEnd && { currentPeriodEnd: args.currentPeriodEnd }),
      ...(args.billingProviderId && { billingProviderId: args.billingProviderId }),
      updatedAt: Date.now(),
    });

    return subscription._id;
  },
});

/**
 * Create or update subscription
 */
export const upsertSubscription = mutation({
  args: {
    clerkId: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("inactive"),
      v.literal("cancelled"),
      v.literal("trialing")
    ),
    plan: v.string(),
    currentPeriodEnd: v.optional(v.number()),
    billingProviderId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Get user by Clerk ID
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    // Check if subscription exists
    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .order("desc")
      .first();

    if (existingSubscription) {
      // Update existing subscription
      await ctx.db.patch(existingSubscription._id, {
        status: args.status,
        plan: args.plan,
        currentPeriodEnd: args.currentPeriodEnd,
        billingProviderId: args.billingProviderId,
        updatedAt: Date.now(),
      });
      return existingSubscription._id;
    }

    // Create new subscription
    const subscriptionId = await ctx.db.insert("subscriptions", {
      userId: user._id,
      clerkId: args.clerkId,
      status: args.status,
      plan: args.plan,
      currentPeriodEnd: args.currentPeriodEnd,
      billingProviderId: args.billingProviderId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return subscriptionId;
  },
});

