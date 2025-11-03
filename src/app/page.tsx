import { Header } from "@/components/header";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center gap-8 text-center">
          <h1 className="text-5xl font-bold tracking-tight">
            Welcome to Your SaaS Boilerplate
          </h1>
          <p className="max-w-2xl text-xl text-gray-600">
            A production-ready Next.js starter with Clerk authentication, Convex
            backend, and billing integration. Get started building your SaaS in
            minutes, not days.
          </p>
          <div className="flex gap-4">
            <Link
              href="/sign-up"
              className="rounded-lg bg-black px-6 py-3 text-white hover:bg-gray-800"
            >
              Get Started
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg border border-gray-300 px-6 py-3 hover:bg-gray-50"
            >
              View Dashboard
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="rounded-lg border p-6">
              <h3 className="mb-2 text-lg font-semibold">🔐 Authentication</h3>
              <p className="text-sm text-gray-600">
                Powered by Clerk with social sign-in, MFA, and user management
              </p>
            </div>
            <div className="rounded-lg border p-6">
              <h3 className="mb-2 text-lg font-semibold">⚡ Real-time Backend</h3>
              <p className="text-sm text-gray-600">
                Convex provides a real-time database with TypeScript functions
              </p>
            </div>
            <div className="rounded-lg border p-6">
              <h3 className="mb-2 text-lg font-semibold">💳 Billing Ready</h3>
              <p className="text-sm text-gray-600">
                Pre-configured billing scaffold ready for Stripe or other providers
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
