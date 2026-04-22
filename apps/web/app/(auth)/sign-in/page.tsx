"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowser } from "@/lib/db/supabase-browser";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createSupabaseBrowser();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError("Invalid email or password. Please try again.");
      return;
    }

    // Fetch role to route correctly
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/onboarding");
      return;
    }

    const { data: dbUser } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = dbUser?.role;

    if (role === "brand") {
      router.push("/brand/dashboard");
    } else if (role === "creator") {
      router.push("/creator/dashboard");
    } else if (role === "manager") {
      router.push("/admin");
    } else {
      router.push("/onboarding");
    }

    router.refresh();
  }

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-text-primary">
        Welcome back
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Sign in to your Bridgr account.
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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
            placeholder="Your password"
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
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="text-amber-gold hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
