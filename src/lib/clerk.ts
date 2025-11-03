import { auth, currentUser } from "@clerk/nextjs/server";

/**
 * Get the current authenticated user's Clerk ID
 * Returns null if not authenticated
 */
export async function getCurrentUserId() {
  const { userId } = await auth();
  return userId;
}

/**
 * Get the current authenticated user's full profile
 * Returns null if not authenticated
 */
export async function getCurrentUser() {
  return await currentUser();
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

