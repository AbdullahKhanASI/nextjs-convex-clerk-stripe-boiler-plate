# Quick Reference Guide

## 🚀 Common Commands

### Development
```bash
# Start Next.js dev server (Terminal 1)
npm run dev

# Start Convex dev server (Terminal 2)
npm run convex:dev

# Run both with package like concurrently (optional)
npm install -D concurrently
# Add to package.json: "dev:all": "concurrently \"npm run dev\" \"npm run convex:dev\""
```

### Production
```bash
# Deploy Convex backend
npm run convex:deploy

# Build Next.js for production
npm run build

# Start production server
npm start
```

### Code Quality
```bash
# Run linter
npm run lint

# Type check
npx tsc --noEmit
```

## 📝 Environment Variables

### Required Variables
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Convex Backend
NEXT_PUBLIC_CONVEX_URL=https://...convex.cloud
CONVEX_DEPLOY_KEY=prod:...  # For production deployment
```

### Optional (for billing)
```env
BILLING_PROVIDER_API_KEY=...
BILLING_PROVIDER_SECRET=...
NEXT_PUBLIC_BILLING_PROVIDER_PUBLISHABLE_KEY=...
```

## 🔑 Key File Locations

### Configuration Files
- `.env.local` - Environment variables (not in git)
- `.env.example` - Template for environment variables
- `middleware.ts` - Route protection middleware
- `convex/auth.config.ts` - Convex auth configuration

### Frontend Pages
- `src/app/page.tsx` - Landing page
- `src/app/sign-in/page.tsx` - Sign in page
- `src/app/sign-up/page.tsx` - Sign up page
- `src/app/dashboard/page.tsx` - Main dashboard
- `src/app/dashboard/billing/page.tsx` - Billing page

### API Routes
- `src/app/api/billing/subscribe/route.ts` - Subscription endpoint
- `src/app/api/webhook/billing/route.ts` - Webhook handler
- `src/app/api/user/sync/route.ts` - User sync endpoint

### Backend (Convex)
- `convex/schema.ts` - Database schema
- `convex/users.ts` - User functions
- `convex/subscriptions.ts` - Subscription functions

### Components & Utils
- `src/components/header.tsx` - Navigation header
- `src/lib/clerk.ts` - Clerk utilities
- `src/lib/convex.ts` - Convex utilities
- `src/lib/convex-provider.tsx` - Convex provider

## 📊 Database Schema

### Users Table
```typescript
{
  clerkId: string,        // Clerk user ID
  email: string,          // User email
  name?: string,          // Full name
  imageUrl?: string,      // Profile picture URL
  createdAt: number       // Timestamp
}
```

### Subscriptions Table
```typescript
{
  userId: Id<"users">,    // Reference to user
  clerkId: string,        // Clerk user ID
  status: "active" | "inactive" | "cancelled" | "trialing",
  plan: string,           // Plan name (free, pro, enterprise)
  currentPeriodEnd?: number,  // Subscription end timestamp
  billingProviderId?: string, // External subscription ID
  createdAt: number,
  updatedAt: number
}
```

## 🔧 Common Tasks

### Add a New Convex Function

1. Create function in `convex/your-function.ts`:
```typescript
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const myQuery = query({
  args: { id: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
```

2. Use in frontend:
```typescript
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const data = useQuery(api.yourFunction.myQuery, { id: userId });
```

### Add a New Protected Route

1. Create page in `src/app/your-route/page.tsx`
2. Middleware will automatically protect it (based on config)
3. To make it public, update `middleware.ts`:
```typescript
const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/your-route(.*)',  // Add your route here
]);
```

### Add a New API Route

1. Create route in `src/app/api/your-route/route.ts`:
```typescript
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  // Your logic here
  return NextResponse.json({ success: true });
}
```

### Modify Database Schema

1. Update `convex/schema.ts`
2. Convex automatically handles migrations
3. If needed, write a migration function in `convex/migrations.ts`

## 🎨 Styling Guide

### Tailwind CSS Classes
This project uses Tailwind CSS 4 (latest version). Common patterns:

```typescript
// Container
<div className="container mx-auto px-4">

// Card
<div className="rounded-lg border bg-white p-6 shadow-sm">

// Button (Primary)
<button className="rounded-lg bg-black px-6 py-3 text-white hover:bg-gray-800">

// Button (Secondary)
<button className="rounded-lg border border-gray-300 px-6 py-3 hover:bg-gray-50">

// Status Badge
<span className="inline-block rounded px-2 py-1 text-xs font-medium bg-green-100 text-green-800">
```

### Font Family
Uses Geist Sans and Geist Mono (loaded automatically):
```css
font-sans  /* Geist Sans */
font-mono  /* Geist Mono */
```

## 🔐 Authentication Patterns

### Server Component
```typescript
import { auth } from "@clerk/nextjs/server";

export default async function Page() {
  const { userId } = await auth();
  if (!userId) return <div>Not authenticated</div>;
  
  // Your content
}
```

### Client Component
```typescript
"use client";
import { useUser } from "@clerk/nextjs";

export default function Page() {
  const { user, isLoaded } = useUser();
  if (!isLoaded) return <div>Loading...</div>;
  if (!user) return <div>Not authenticated</div>;
  
  // Your content
}
```

### API Route
```typescript
import { auth } from "@clerk/nextjs/server";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }
  
  // Your logic
}
```

## 📱 Real-time Data Patterns

### Query (Read)
```typescript
"use client";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

const data = useQuery(api.myFunction.myQuery, { arg: "value" });
```

### Mutation (Write)
```typescript
"use client";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";

const mutate = useMutation(api.myFunction.myMutation);
await mutate({ arg: "value" });
```

### Action (External API calls)
```typescript
"use client";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";

const runAction = useAction(api.myFunction.myAction);
await runAction({ arg: "value" });
```

## 🐛 Debugging Tips

### Check Clerk Authentication
```typescript
// In any server component or API route
const { userId } = await auth();
console.log("Current user:", userId);
```

### Check Convex Queries
- Open Convex dashboard
- Go to "Logs" tab
- Watch real-time function calls and errors

### Check API Routes
- Open browser DevTools → Network tab
- Filter by "Fetch/XHR"
- Check request/response payloads

### Check Environment Variables
```typescript
// Add temporarily to check if vars are loaded
console.log({
  clerkKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.slice(0, 10),
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL,
});
```

## 🚀 Performance Tips

1. **Use React Server Components** where possible (default in App Router)
2. **Lazy load heavy components**:
```typescript
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <div>Loading...</div>
});
```
3. **Optimize images**:
```typescript
import Image from "next/image";
<Image src="/image.jpg" alt="..." width={500} height={300} />
```
4. **Use Convex pagination** for large lists
5. **Cache Convex queries** (automatic, but be aware)

## 📦 Recommended Packages

```bash
# Forms
npm install react-hook-form zod @hookform/resolvers

# UI Components
npm install @radix-ui/react-dropdown-menu @radix-ui/react-dialog

# Date handling
npm install date-fns

# Real Stripe integration
npm install stripe @stripe/stripe-js

# Email
npm install resend

# Analytics
npm install @vercel/analytics
```

## 🎯 Production Checklist

- [ ] Set all environment variables in Vercel
- [ ] Deploy Convex with `npm run convex:deploy`
- [ ] Configure production URLs in Clerk dashboard
- [ ] Set up custom domain
- [ ] Configure billing webhooks
- [ ] Test sign-up flow in production
- [ ] Test subscription flow in production
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Configure email notifications
- [ ] Set up monitoring (Vercel Analytics, etc.)

## 📞 Support Resources

- [Clerk Discord](https://clerk.com/discord)
- [Convex Discord](https://convex.dev/community)
- [Next.js Discord](https://nextjs.org/discord)
- [GitHub Issues](https://github.com/your-repo/issues)

