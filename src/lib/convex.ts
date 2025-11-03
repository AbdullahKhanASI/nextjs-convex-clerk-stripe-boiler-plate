/**
 * Convex helper utilities
 * This file contains helper functions for working with Convex
 */

export const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;

if (!CONVEX_URL) {
  console.warn(
    "NEXT_PUBLIC_CONVEX_URL is not set. Please add it to your .env.local file."
  );
}

/**
 * Format a timestamp into a readable date string
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Check if a subscription is active
 */
export function isSubscriptionActive(
  status: "active" | "inactive" | "cancelled" | "trialing"
): boolean {
  return status === "active" || status === "trialing";
}

