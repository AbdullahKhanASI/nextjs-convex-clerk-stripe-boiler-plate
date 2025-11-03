# Next.js SaaS Boilerplate

A production-ready SaaS boilerplate built with Next.js 16, Clerk authentication, Convex real-time backend, and billing integration scaffold.

## 🚀 Features

- ⚡ **Next.js 16** - App Router, TypeScript, Tailwind CSS
- 🔐 **Clerk Authentication** - Sign-up, sign-in, social providers, user management
- 📦 **Convex Backend** - Real-time database with TypeScript functions
- 💳 **Billing Scaffold** - Pre-configured subscription logic (Stripe-ready)
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS
- 🔒 **Protected Routes** - Middleware-based authentication
- 📊 **Dashboard** - User dashboard with subscription management

## 📁 Project Structure

```
├── convex/                  # Convex backend functions
│   ├── schema.ts           # Database schema (users, subscriptions)
│   ├── users.ts            # User management functions
│   ├── subscriptions.ts    # Subscription functions
│   └── auth.config.ts      # Clerk integration config
├── src/
│   ├── app/                           # Next.js App Router pages
│   │   ├── api/                       # API routes
│   │   │   ├── billing/               # Billing endpoints
│   │   │   ├── user/                  # User sync endpoint
│   │   │   └── webhook/               # Webhook handlers
│   │   ├── dashboard/                 # Protected dashboard pages
│   │   ├── sign-in/[[...sign-in]]/    # Clerk sign-in (catch-all)
│   │   ├── sign-up/[[...sign-up]]/    # Clerk sign-up (catch-all)
│   │   ├── layout.tsx                 # Root layout with providers
│   │   └── page.tsx                   # Landing page
│   ├── components/         # React components
│   │   └── header.tsx      # Navigation header
│   ├── lib/                # Utility functions
│   │   ├── clerk.ts        # Clerk helpers
│   │   ├── convex.ts       # Convex helpers
│   │   └── convex-provider.tsx  # Convex provider
│   └── middleware.ts       # Clerk middleware for route protection
└── .env.local              # Environment variables
```

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Clerk Authentication

1. Create a free account at [Clerk](https://clerk.com)
2. Create a new application in the Clerk dashboard
3. Copy your API keys to `.env.local`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

4. Configure your Clerk application:
   - Go to **User & Authentication** → **Email, Phone, Username**
   - Enable email authentication
   - (Optional) Enable social providers (Google, GitHub, etc.)

### 3. Set Up Convex Backend

1. Create a free account at [Convex](https://convex.dev)
2. Install the Convex CLI globally (if not already installed):

```bash
npm install -g convex
```

3. Initialize Convex in your project:

```bash
npx convex dev
```

This will:
- Create a new Convex project
- Generate a `.env.local` file with `NEXT_PUBLIC_CONVEX_URL`
- Start the Convex development server

4. Configure Clerk authentication in Convex:
   - Go to your Convex dashboard → Settings → Environment Variables
   - Add `CLERK_JWT_ISSUER_DOMAIN` (find this in Clerk dashboard under **API Keys** → **JWT Templates**)
   - The value should look like: `https://your-clerk-domain.clerk.accounts.dev`

### 4. Run the Development Servers

You need to run **two** development servers simultaneously:

**Terminal 1 - Next.js:**
```bash
npm run dev
```

**Terminal 2 - Convex:**
```bash
npm run convex:dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

### 5. Test the Integration

1. Visit [http://localhost:3000](http://localhost:3000)
2. Click "Sign Up" and create an account
3. After signing in, you should be redirected to the dashboard
4. Navigate to the billing page to see subscription management

## 💳 Billing Integration

The boilerplate includes a **placeholder billing system**. To integrate a real payment provider:

### Stripe Integration (Recommended)

1. Install Stripe SDK:
```bash
npm install stripe @stripe/stripe-js
```

2. Add Stripe keys to `.env.local`:
```env
BILLING_PROVIDER_API_KEY=sk_test_...
NEXT_PUBLIC_BILLING_PROVIDER_PUBLISHABLE_KEY=pk_test_...
BILLING_PROVIDER_WEBHOOK_SECRET=whsec_...
```

3. Update the subscription API route at `src/app/api/billing/subscribe/route.ts`:
   - Uncomment and configure Stripe checkout session creation
   - Replace the mock billing provider logic

4. Update the webhook handler at `src/app/api/webhook/billing/route.ts`:
   - Uncomment and configure Stripe webhook signature verification
   - Add your Stripe webhook secret

5. Configure Stripe webhook in dashboard:
   - URL: `https://your-domain.com/api/webhook/billing`
   - Events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.payment_failed`

### Other Payment Providers

The boilerplate is designed to work with any billing provider (Paddle, Lemon Squeezy, etc.):

1. Update API routes in `src/app/api/billing/`
2. Update webhook handler in `src/app/api/webhook/billing/`
3. Ensure you update the Convex `subscriptions` table accordingly

## 🚢 Deployment

### Deploy Convex

```bash
npm run convex:deploy
```

This will deploy your Convex backend to production. Update your `.env.local` with the production URL.

### Deploy Next.js to Vercel

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_CONVEX_URL` (from Convex production deployment)
   - `CONVEX_DEPLOY_KEY` (from Convex dashboard)
   - Billing provider keys (if using real payments)
4. Deploy!

## 🔧 Available Scripts

- `npm run dev` - Start Next.js development server
- `npm run build` - Build Next.js for production
- `npm start` - Start Next.js production server
- `npm run convex:dev` - Start Convex development server
- `npm run convex:deploy` - Deploy Convex to production
- `npm run lint` - Run ESLint

## 📚 Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Convex Documentation](https://docs.convex.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 🤝 Contributing

This is a boilerplate template. Feel free to customize it for your needs!

## 📝 License

MIT

## 🆘 Troubleshooting

### Clerk authentication not working
- Verify your API keys in `.env.local`
- Check that middleware.ts is properly configured
- Ensure you've enabled email authentication in Clerk dashboard

### Convex connection errors
- Run `npx convex dev` to ensure the development server is running
- Check that `NEXT_PUBLIC_CONVEX_URL` is set correctly
- Verify `CLERK_JWT_ISSUER_DOMAIN` is configured in Convex dashboard

### Subscription data not syncing
- Ensure the user sync endpoint is being called after sign-in
- Check Convex logs in the dashboard for errors
- Verify the schema matches your data structure

For more help, check the documentation links above or open an issue.
