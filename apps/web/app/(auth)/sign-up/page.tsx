"use client";

import { useState } from "react";
import Link from "next/link";
import { createSupabaseBrowser } from "@/lib/db/supabase-browser";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createSupabaseBrowser();
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message + ". Please check your details and try again.");
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-text-primary">
          Check your email
        </h2>
        <p className="mt-4 text-text-secondary">
          We sent a confirmation link to <strong className="text-text-primary">{email}</strong>.
          Click it to activate your account.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-text-primary">
        Create your account
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Join Bridgr as a brand or creator.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-text-secondary">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-text-secondary">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
            placeholder="At least 8 characters"
          />
        </div>

        {error && (
          <p className="text-sm text-brand-red">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-[var(--form-radius)] bg-amber-gold px-4 py-2.5 text-sm font-semibold text-bg-base transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-amber-gold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
