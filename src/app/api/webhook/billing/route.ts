import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/webhook/billing
 * Handle webhooks from billing provider (e.g., Stripe, Paddle)
 * 
 * This endpoint should be configured in your billing provider's webhook settings
 */
export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get("stripe-signature"); // Change based on your provider

    // TODO: Verify webhook signature
    // Example for Stripe:
    // const event = stripe.webhooks.constructEvent(
    //   body,
    //   signature!,
    //   process.env.BILLING_PROVIDER_WEBHOOK_SECRET!
    // );

    // For now, parse the body as JSON
    const event = JSON.parse(body);

    console.log("Received webhook event:", event.type);

    // Handle different event types
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
        await handleSubscriptionUpdate(event.data.object);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionCancellation(event.data.object);
        break;

      case "invoice.payment_succeeded":
        await handlePaymentSucceeded(event.data.object);
        break;

      case "invoice.payment_failed":
        await handlePaymentFailed(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 400 }
    );
  }
}

async function handleSubscriptionUpdate(subscription: any) {
  // TODO: Extract actual Clerk user ID from subscription metadata
  const clerkId = subscription.metadata?.clerkId;

  if (!clerkId) {
    console.error("No Clerk ID found in subscription metadata");
    return;
  }

  await convex.mutation(api.subscriptions.updateSubscription, {
    clerkId: clerkId,
    status: subscription.status === "active" ? "active" : "inactive",
    plan: subscription.items?.data[0]?.price?.lookup_key || "pro",
    currentPeriodEnd: subscription.current_period_end * 1000,
    billingProviderId: subscription.id,
  });
}

async function handleSubscriptionCancellation(subscription: any) {
  const clerkId = subscription.metadata?.clerkId;

  if (!clerkId) {
    console.error("No Clerk ID found in subscription metadata");
    return;
  }

  await convex.mutation(api.subscriptions.updateSubscription, {
    clerkId: clerkId,
    status: "cancelled",
    currentPeriodEnd: subscription.current_period_end * 1000,
    billingProviderId: subscription.id,
  });
}

async function handlePaymentSucceeded(invoice: any) {
  console.log("Payment succeeded for invoice:", invoice.id);
  // Optionally update payment history or send confirmation email
}

async function handlePaymentFailed(invoice: any) {
  console.log("Payment failed for invoice:", invoice.id);
  // Optionally notify user of failed payment
}

