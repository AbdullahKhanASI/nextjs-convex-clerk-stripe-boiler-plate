# Setup Guide - Step by Step

This guide will walk you through setting up the Next.js SaaS boilerplate from scratch.

## Prerequisites

- Node.js 18+ installed
- npm or pnpm or yarn
- A GitHub account (for deployment)
- Basic knowledge of React and TypeScript

## Step 1: Initial Setup (5 minutes)

### 1.1 Install Dependencies

```bash
npm install
```

This will install:

- Next.js 16 with App Router
- Clerk for authentication
- Convex for real-time backend
- Tailwind CSS for styling
- TypeScript for type safety

## Step 2: Clerk Authentication Setup (10 minutes)

### 2.1 Create Clerk Account

1. Go to [https://clerk.com](https://clerk.com)
2. Click "Start building for free"
3. Sign up with GitHub, Google, or email

### 2.2 Create Application

1. After signing in, click "Add application"
2. Choose a name (e.g., "My SaaS App")
3. Select authentication methods:
   - ✅ Email
   - ✅ Google (optional)
   - ✅ GitHub (optional)
4. Click "Create application"

### 2.3 Get API Keys

1. In the Clerk dashboard, go to **API Keys**
2. Copy the following values:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (starts with `pk_test_`)
   - `CLERK_SECRET_KEY` (starts with `sk_test_`)

### 2.4 Update Environment Variables

Open `.env.local` and update:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_actual_key_here
CLERK_SECRET_KEY=sk_test_your_actual_key_here
```

### 2.5 Configure Paths in Clerk Dashboard

1. In Clerk dashboard, go to **Paths** (in the left sidebar)

2. **Set Fallback Development Host**:
   - Under "Fallback development host", enter: `http://localhost:3000`

3. **Configure Application Paths** (optional, can leave blank):
   - Home URL: Leave blank or enter `/`
   - Unauthorized sign in URL: Leave blank or enter `/sign-in`

4. **Configure Component Paths**:
   - Scroll down to "Component paths" section
   - For `<SignIn />`: Select **"Sign-in page on development host"** (not Account Portal)
   - For `<SignUp />`: Select **"Sign-up page on development host"** (not Account Portal)
   - For **Signing Out**: Select **"Page on development host"** (not Account Portal)

> **Note**: The actual sign-in and sign-up paths (`/sign-in` and `/sign-up`) are already configured in your code. Selecting "development host" tells Clerk to use your custom pages instead of the hosted Account Portal.

## Step 3: Convex Backend Setup (10 minutes)

### 3.1 Create Convex Account

1. Go to [https://convex.dev](https://convex.dev)
2. Click "Start Building"
3. Sign up with GitHub (recommended)

### 3.2 Initialize Convex

Run the following command in your project directory:

```bash
npx convex dev
```

This will:

- Prompt you to log in (if not already)
- Create a new Convex project
- Generate configuration files
- Update `.env.local` with `NEXT_PUBLIC_CONVEX_URL`
- Start the Convex development server

When prompted:

- **Project name**: Choose any name (e.g., "my-saas-app")
- **Create new project**: Yes
- **Team**: Select your personal team or create one

### 3.3 Configure Clerk Authentication in Convex

1. Get your Clerk JWT Issuer Domain:
   - Go to Clerk dashboard
   - Navigate to **API Keys** → **Advanced** → **JWT Templates**
   - Click on "convex" template (or create one)
   - Copy the **Issuer URL** (looks like `https://your-app.clerk.accounts.dev`)

2. Add it to Convex:
   - Go to your Convex dashboard
   - Open your project
   - Go to **Settings** → **Environment Variables**
   - Click "Add Variable"
   - Name: `CLERK_JWT_ISSUER_DOMAIN`
   - Value: Your Clerk issuer URL
   - Click "Save"

### 3.4 Verify Convex Connection

The Convex dev server should be running. You should see output like:

```
✔ Convex backend ready at https://your-project.convex.cloud
✔ Watching for changes...
```

Keep this terminal window open!

## Step 4: Running the Application (2 minutes)

### 4.1 Start Next.js Development Server

Open a **new terminal window** and run:

```bash
npm run dev
```

### 4.2 Access the Application

Open your browser and navigate to:

```
http://localhost:3000
```

You should see the landing page!

## Step 5: Test the Application (5 minutes)

### 5.1 Test Sign Up

1. Click "Sign Up" or "Get Started"
2. Enter your email and create a password
3. Complete the sign-up flow
4. You should be redirected to the dashboard

### 5.2 Test Dashboard

1. Verify you can see your email in the header
2. Check that the subscription shows "Free" and "Inactive"
3. Click "Manage Billing" to go to the billing page

### 5.3 Test Billing (Mock Mode)

1. On the billing page, click "Upgrade to Pro"
2. This will create a mock subscription
3. The subscription status should update to "Active"
4. The current period end date should show 30 days from now

### 5.4 Test Sign Out

1. Click on your profile picture in the header
2. Click "Sign Out"
3. You should be redirected to the home page

## Step 6: Understanding the Project Structure

### Key Files and Their Purpose

| File/Folder                               | Purpose                                     |
| ----------------------------------------- | ------------------------------------------- |
| `src/middleware.ts`                       | Protects routes with Clerk authentication   |
| `src/app/layout.tsx`                      | Root layout with Clerk and Convex providers |
| `src/lib/convex-provider.tsx`             | Convex client setup with Clerk integration  |
| `src/app/sign-in/[[...sign-in]]/page.tsx` | Clerk sign-in page (catch-all route)        |
| `src/app/sign-up/[[...sign-up]]/page.tsx` | Clerk sign-up page (catch-all route)        |
| `convex/schema.ts`                        | Database schema (users, subscriptions)      |
| `convex/users.ts`                         | User management functions                   |
| `convex/subscriptions.ts`                 | Subscription management functions           |
| `src/app/api/billing/subscribe/route.ts`  | Subscription creation API                   |
| `src/app/api/webhook/billing/route.ts`    | Webhook handler for billing provider        |

### How Authentication Works

1. User signs up/in via Clerk
2. Clerk issues a JWT token
3. Middleware validates the token on protected routes
4. Convex verifies the token and allows database access
5. User data is synced to Convex database

### How Billing Works (Current Mock Mode)

1. User clicks "Upgrade" on billing page
2. Frontend calls `/api/billing/subscribe`
3. API creates a mock subscription
4. Convex database is updated with subscription status
5. Dashboard reflects the new subscription

## Step 7: Next Steps

### Option A: Integrate Real Billing (Stripe)

Follow the "Billing Integration" section in README.md to:

1. Install Stripe SDK
2. Create Stripe account and get API keys
3. Update billing API routes
4. Configure webhooks

### Option B: Customize the UI

1. Modify `src/app/page.tsx` for landing page
2. Update `src/components/header.tsx` for navigation
3. Customize colors in `src/app/globals.css`
4. Add new pages in `src/app/`

### Option C: Add Features

Examples of features you can add:

- User profile management
- Team/workspace functionality
- Additional database tables in `convex/schema.ts`
- More API routes in `src/app/api/`

## Step 8: Deployment

### 8.1 Deploy Convex Backend

```bash
npm run convex:deploy
```

This creates a production deployment and gives you a production URL.

### 8.2 Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repository
5. Add environment variables (same as `.env.local`)
6. Click "Deploy"

### 8.3 Configure Production Environment Variables

In Vercel dashboard, add:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CONVEX_URL` (production URL from Convex)
- `CONVEX_DEPLOY_KEY` (from Convex dashboard)

## Troubleshooting

### Issue: "Clerk is not initialized"

**Solution**: Make sure you have valid Clerk API keys in `.env.local` and restart the dev server.

### Issue: "Convex connection failed"

**Solution**:

1. Ensure `npx convex dev` is running in a separate terminal
2. Check that `NEXT_PUBLIC_CONVEX_URL` is in `.env.local`
3. Verify the URL matches your Convex dashboard

### Issue: "Unauthorized" errors in Convex

**Solution**:

1. Check that `CLERK_JWT_ISSUER_DOMAIN` is set in Convex dashboard
2. The value should match your Clerk issuer (not your Next.js URL)
3. Restart Convex dev server after adding the variable

### Issue: Subscription not updating

**Solution**:

1. Open browser DevTools → Network tab
2. Check if API calls to `/api/billing/subscribe` are successful
3. Check Convex logs in the terminal for errors

### Issue: TypeScript errors

**Solution**:

1. Run `npm install` to ensure all dependencies are installed
2. Restart your TypeScript server in VS Code
3. Check that `convex/_generated` folder exists (created by Convex dev)

## Getting Help

- **Clerk Support**: [https://clerk.com/support](https://clerk.com/support)
- **Convex Discord**: [https://convex.dev/community](https://convex.dev/community)
- **Next.js Docs**: [https://nextjs.org/docs](https://nextjs.org/docs)

## Summary

✅ You now have a fully functional SaaS boilerplate with:

- User authentication (Clerk)
- Real-time database (Convex)
- Subscription management (mock mode)
- Protected routes
- Beautiful UI

**Total setup time**: ~30 minutes

Now you can focus on building your unique SaaS features instead of setting up authentication and infrastructure!
