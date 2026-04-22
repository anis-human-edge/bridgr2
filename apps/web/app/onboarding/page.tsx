"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/db/supabase-browser";
import { z } from "zod/v4";

const roleSchema = z.enum(["brand", "creator"]);

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function selectRole(rawRole: string) {
    setError(null);

    const parsed = roleSchema.safeParse(rawRole);
    if (!parsed.success) {
      setError("Please select a valid role.");
      return;
    }

    setLoading(true);
    const role = parsed.data;
    const supabase = createSupabaseBrowser();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Session expired. Please sign in again.");
      setLoading(false);
      router.push("/sign-in");
      return;
    }

    // Upsert the users row with the selected role
    const { error: dbError } = await supabase.from("users").upsert(
      {
        id: user.id,
        email: user.email!,
        role,
      },
      { onConflict: "id" }
    );

    setLoading(false);

    if (dbError) {
      setError("Could not save your role. Please try again.");
      return;
    }

    router.push(role === "brand" ? "/brand/dashboard" : "/creator/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-base px-4">
      <h1 className="font-serif text-4xl font-bold text-text-primary">
        Bridgr
      </h1>
      <p className="mt-4 text-lg text-text-secondary">
        How will you use Bridgr?
      </p>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <button
          onClick={() => selectRole("brand")}
          disabled={loading}
          className="group w-64 rounded-[var(--form-radius)] border-2 border-brand-red bg-bg-card p-6 text-left transition-colors hover:bg-bg-card-hover disabled:opacity-50"
        >
          <h2 className="text-xl font-semibold text-brand-red">
            I&apos;m a Brand
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Launch products with AI-driven market intelligence and real creator
            feedback.
          </p>
        </button>

        <button
          onClick={() => selectRole("creator")}
          disabled={loading}
          className="group w-64 rounded-[var(--form-radius)] border-2 border-creator-green bg-bg-card p-6 text-left transition-colors hover:bg-bg-card-hover disabled:opacity-50"
        >
          <h2 className="text-xl font-semibold text-creator-green">
            I&apos;m a Creator
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Build your professional profile through contribution quality, not
            follower count.
          </p>
        </button>
      </div>

      {error && (
        <p className="mt-4 text-sm text-brand-red">{error}</p>
      )}
    </div>
  );
}
