import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/billing/subscribe
 * Create or update a subscription for the authenticated user
 */
export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get full user details from Clerk
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Ensure user exists in Convex (sync if needed)
    await convex.mutation(api.users.upsertUser, {
      clerkId: user.id,
      email: user.emailAddresses[0]?.emailAddress || "",
      name: user.firstName
        ? `${user.firstName} ${user.lastName || ""}`.trim()
        : undefined,
      imageUrl: user.imageUrl,
    });

    const body = await request.json();
    const { plan = "pro" } = body;

    // TODO: Replace this with your actual billing provider integration
    // Example for Stripe:
    // const session = await stripe.checkout.sessions.create({
    //   customer_email: user.emailAddresses[0].emailAddress,
    //   line_items: [{ price: PRICE_ID, quantity: 1 }],
    //   mode: 'subscription',
    //   success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?success=true`,
    //   cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?canceled=true`,
    // });

    // For now, we'll simulate a successful subscription creation
    const mockBillingProviderId = `sub_${Date.now()}_${userId}`;
    const currentPeriodEnd = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days from now

    // Update subscription in Convex
    await convex.mutation(api.subscriptions.upsertSubscription, {
      clerkId: userId,
      status: "active",
      plan: plan,
      currentPeriodEnd: currentPeriodEnd,
      billingProviderId: mockBillingProviderId,
    });

    return NextResponse.json({
      success: true,
      message: "Subscription created successfully",
      subscription: {
        status: "active",
        plan: plan,
        currentPeriodEnd: currentPeriodEnd,
      },
      // TODO: Return checkout session URL for real billing providers
      // checkoutUrl: session.url,
    });
  } catch (error) {
    console.error("Subscription error:", error);
    return NextResponse.json(
      { error: "Failed to create subscription" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/billing/subscribe
 * Get the current user's subscription status
 */
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscription = await convex.query(api.subscriptions.getUserSubscription, {
      clerkId: userId,
    });

    return NextResponse.json({ subscription });
  } catch (error) {
    console.error("Get subscription error:", error);
    return NextResponse.json(
      { error: "Failed to get subscription" },
      { status: 500 }
    );
  }
}

