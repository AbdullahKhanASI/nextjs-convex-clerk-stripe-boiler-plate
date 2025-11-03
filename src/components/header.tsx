"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";

export function Header() {
  const { isSignedIn, user } = useUser();

  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          SaaS Boilerplate
        </Link>
        <nav className="flex items-center gap-4">
          {isSignedIn ? (
            <>
              <span className="text-sm text-gray-600">
                Hello, {user.emailAddresses[0]?.emailAddress}
              </span>
              <Link
                href="/dashboard"
                className="text-sm font-medium hover:underline"
              >
                Dashboard
              </Link>
              <UserButton afterSignOutUrl="/" />
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="text-sm font-medium hover:underline"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-md bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

