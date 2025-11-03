"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Header } from "@/components/header";
import Link from "next/link";
import { isSubscriptionActive } from "@/lib/convex";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const upsertUser = useMutation(api.users.upsertUser);
  const subscription = useQuery(
    api.subscriptions.getUserSubscription,
    user?.id ? { clerkId: user.id } : "skip"
  );

  // Sync user to Convex on mount
  useEffect(() => {
    if (user) {
      upsertUser({
        clerkId: user.id,
        email: user.emailAddresses[0]?.emailAddress || "",
        name: user.firstName
          ? `${user.firstName} ${user.lastName || ""}`.trim()
          : undefined,
        imageUrl: user.imageUrl,
      });
    }
  }, [user, upsertUser]);

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Please sign in to access the dashboard</div>
      </div>
    );
  }

  const isActive = subscription ? isSubscriptionActive(subscription.status) : false;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {user.firstName || user.emailAddresses[0]?.emailAddress}!
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              Account Status
            </h3>
            <p className="text-2xl font-bold">
              {user.emailAddresses[0]?.emailAddress}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Member since {new Date(user.createdAt!).toLocaleDateString()}
            </p>
          </div>

          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              Subscription
            </h3>
            <p className="text-2xl font-bold capitalize">
              {subscription?.plan || "Free"}
            </p>
            <p className="mt-2 text-sm">
              <span
                className={`inline-block rounded px-2 py-1 text-xs font-medium ${
                  isActive
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {subscription?.status || "Inactive"}
              </span>
            </p>
          </div>

          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-2 text-sm font-medium text-gray-500">
              Quick Actions
            </h3>
            <div className="flex flex-col gap-2">
              <Link
                href="/dashboard/billing"
                className="text-sm text-blue-600 hover:underline"
              >
                Manage Billing →
              </Link>
              <Link
                href="#"
                className="text-sm text-blue-600 hover:underline"
              >
                Account Settings →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Getting Started</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded border p-4">
              <h3 className="mb-2 font-medium">🔐 Authentication</h3>
              <p className="text-sm text-gray-600">
                Your app is already set up with Clerk authentication. Users can
                sign in with email, social providers, and more.
              </p>
            </div>
            <div className="rounded border p-4">
              <h3 className="mb-2 font-medium">⚡ Real-time Data</h3>
              <p className="text-sm text-gray-600">
                Convex provides real-time database queries. Any changes to your
                data will automatically update across all connected clients.
              </p>
            </div>
            <div className="rounded border p-4">
              <h3 className="mb-2 font-medium">💳 Billing Integration</h3>
              <p className="text-sm text-gray-600">
                The billing scaffold is ready. Connect your Stripe or other
                payment provider to start accepting payments.
              </p>
            </div>
            <div className="rounded border p-4">
              <h3 className="mb-2 font-medium">🚀 Deploy</h3>
              <p className="text-sm text-gray-600">
                Deploy to Vercel with one click. Your Convex backend will
                automatically scale with your application.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

