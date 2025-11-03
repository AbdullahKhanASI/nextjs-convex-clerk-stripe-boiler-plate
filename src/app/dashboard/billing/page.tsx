"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Header } from "@/components/header";
import { useState, useEffect } from "react";
import { isSubscriptionActive, formatDate } from "@/lib/convex";

export default function BillingPage() {
  const { user, isLoaded } = useUser();
  const upsertUser = useMutation(api.users.upsertUser);
  const subscription = useQuery(
    api.subscriptions.getUserSubscription,
    user?.id ? { clerkId: user.id } : "skip"
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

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
        <div className="text-lg">Please sign in to access billing</div>
      </div>
    );
  }

  const isActive = subscription ? isSubscriptionActive(subscription.status) : false;

  const handleSubscribe = async (plan: string) => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/billing/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Subscription updated successfully!");
        // In a real app, you would redirect to the checkout URL
        // if (data.checkoutUrl) {
        //   window.location.href = data.checkoutUrl;
        // }
      } else {
        setMessage(data.error || "Failed to update subscription");
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.");
      console.error("Subscribe error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Billing & Subscription</h1>
          <p className="text-gray-600">
            Manage your subscription and billing information
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-lg p-4 ${
              message.includes("success")
                ? "bg-green-50 text-green-800"
                : "bg-red-50 text-red-800"
            }`}
          >
            {message}
          </div>
        )}

        {/* Current Subscription */}
        <div className="mb-8 rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Current Subscription</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Plan</p>
              <p className="text-lg font-medium capitalize">
                {subscription?.plan || "Free"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Status</p>
              <p className="text-lg font-medium">
                <span
                  className={`inline-block rounded px-2 py-1 text-sm ${
                    isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {subscription?.status || "Inactive"}
                </span>
              </p>
            </div>
            {subscription?.currentPeriodEnd && (
              <div>
                <p className="text-sm text-gray-500">Current Period Ends</p>
                <p className="text-lg font-medium">
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
            )}
            {subscription?.billingProviderId && (
              <div>
                <p className="text-sm text-gray-500">Subscription ID</p>
                <p className="text-sm font-mono text-gray-600">
                  {subscription.billingProviderId}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold">Available Plans</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {/* Free Plan */}
            <div className="rounded-lg border p-6">
              <h3 className="mb-2 text-xl font-bold">Free</h3>
              <p className="mb-4 text-3xl font-bold">$0</p>
              <p className="mb-4 text-sm text-gray-600">
                Perfect for getting started
              </p>
              <ul className="mb-6 space-y-2 text-sm">
                <li>✓ Basic features</li>
                <li>✓ Community support</li>
                <li>✓ 100 API requests/day</li>
              </ul>
              <button
                disabled={subscription?.plan === "free"}
                className="w-full rounded bg-gray-200 py-2 text-sm font-medium disabled:opacity-50"
              >
                {subscription?.plan === "free" ? "Current Plan" : "Downgrade"}
              </button>
            </div>

            {/* Pro Plan */}
            <div className="rounded-lg border-2 border-blue-500 p-6">
              <div className="mb-2 text-xs font-semibold uppercase text-blue-500">
                Most Popular
              </div>
              <h3 className="mb-2 text-xl font-bold">Pro</h3>
              <p className="mb-4 text-3xl font-bold">
                $29<span className="text-sm font-normal text-gray-600">/mo</span>
              </p>
              <p className="mb-4 text-sm text-gray-600">
                For growing businesses
              </p>
              <ul className="mb-6 space-y-2 text-sm">
                <li>✓ All Free features</li>
                <li>✓ Priority support</li>
                <li>✓ 10,000 API requests/day</li>
                <li>✓ Advanced analytics</li>
              </ul>
              <button
                onClick={() => handleSubscribe("pro")}
                disabled={loading || subscription?.plan === "pro"}
                className="w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
              >
                {loading
                  ? "Processing..."
                  : subscription?.plan === "pro"
                  ? "Current Plan"
                  : "Upgrade to Pro"}
              </button>
            </div>

            {/* Enterprise Plan */}
            <div className="rounded-lg border p-6">
              <h3 className="mb-2 text-xl font-bold">Enterprise</h3>
              <p className="mb-4 text-3xl font-bold">
                $99<span className="text-sm font-normal text-gray-600">/mo</span>
              </p>
              <p className="mb-4 text-sm text-gray-600">
                For large organizations
              </p>
              <ul className="mb-6 space-y-2 text-sm">
                <li>✓ All Pro features</li>
                <li>✓ Dedicated support</li>
                <li>✓ Unlimited API requests</li>
                <li>✓ Custom integrations</li>
                <li>✓ SLA guarantee</li>
              </ul>
              <button
                onClick={() => handleSubscribe("enterprise")}
                disabled={loading || subscription?.plan === "enterprise"}
                className="w-full rounded bg-black py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {loading
                  ? "Processing..."
                  : subscription?.plan === "enterprise"
                  ? "Current Plan"
                  : "Upgrade to Enterprise"}
              </button>
            </div>
          </div>
        </div>

        {/* Billing Info Note */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <h3 className="mb-2 font-medium text-blue-900">
            💡 Setup Required
          </h3>
          <p className="text-sm text-blue-800">
            This is a placeholder billing interface. To enable real payments,
            integrate your preferred billing provider (Stripe, Paddle, etc.) by
            updating the API routes in <code className="rounded bg-blue-100 px-1">src/app/api/billing/</code>.
            See the README for detailed instructions.
          </p>
        </div>
      </main>
    </div>
  );
}

