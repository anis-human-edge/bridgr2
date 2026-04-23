"use client";

import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/db/supabase-browser";
import { useCreatorPlannerStore } from "@/lib/creator-planner/store";
import { Loader2, CheckCircle2, X, Sparkles, Shield, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";

const INPUT_CLS =
  "w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none";

export function CreatorSignUpModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const stepData = useCreatorPlannerStore((s) => s.stepData);

  const [tab, setTab] = useState<"create" | "login">("create");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  async function handleCreate() {
    setLoading(true);
    setError("");

    try {
      const supabase = createSupabaseBrowser();

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { first_name: firstName, last_name: lastName, role: "creator" },
        },
      });

      if (authError) {
        if (authError.message.includes("already registered")) {
          setError("This email is already registered. Try signing in instead.");
          setTab("login");
          setLoading(false);
          return;
        }
        throw authError;
      }

      const userId = authData.user?.id;
      if (!userId) throw new Error("Sign-up failed. Please try again.");

      await supabase.from("users").upsert(
        { id: userId, email, role: "creator" as const },
        { onConflict: "id" }
      );

      const audienceProfile = {
        ageMin: stepData.step3.audienceAgeMin,
        ageMax: stepData.step3.audienceAgeMax,
        genderMix: stepData.step3.audienceGenderMix,
        topCountries: stepData.step3.topCountries,
        platforms: stepData.step2.platforms.map((p) => ({
          platform: p.platform,
          followerRange: p.followerRange,
        })),
      };

      await supabase.from("creators").insert({
        user_id: userId,
        display_name: stepData.step1.displayName || `${firstName} ${lastName}`,
        bio: stepData.step1.bio || null,
        location: stepData.step1.location || null,
        primary_language: stepData.step1.primaryLanguage || "English",
        monthly_availability_hours: stepData.step1.availabilityHours,
        product_categories: stepData.step3.categories,
        sub_niches: stepData.step3.contentStyleTags,
        content_approaches: stepData.step4.contentTypes,
        audience_profile: audienceProfile,
        visibility_level: "open_to_brands" as const,
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    setLoading(true);
    setError("");

    try {
      const supabase = createSupabaseBrowser();
      const { error: authError } =
        await supabase.auth.signInWithPassword({ email, password });

      if (authError) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }

      router.push("/creator/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="relative w-full max-w-md rounded-2xl border border-[var(--form-border-color)] bg-bg-panel">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-text-muted hover:text-text-primary"
        >
          <X className="h-5 w-5" />
        </button>

        {success ? (
          <div className="flex flex-col items-center gap-4 p-8 text-center">
            <CheckCircle2 className="h-12 w-12 text-creator-green" />
            <h2 className="font-serif text-xl font-bold text-text-primary">
              Welcome to Bridgr
            </h2>
            <p className="text-sm text-text-secondary">
              Your creator profile has been created. Complete your profile to start discovering products.
            </p>
            <button
              onClick={() => {
                router.push("/creator/dashboard");
                router.refresh();
              }}
              className="mt-2 rounded-[var(--form-radius)] bg-creator-green px-6 py-2.5 text-sm font-medium text-text-primary transition-opacity hover:opacity-90"
            >
              Go to dashboard
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-[var(--form-border-color)] p-6 pb-4">
              <h2 className="font-serif text-xl font-bold text-text-primary">
                Join Bridgr as a Creator
              </h2>
              <p className="mt-1 text-xs text-text-secondary">
                Create your account to save your profile and start connecting with brands.
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <ValueCard
                  icon={<Sparkles className="h-4 w-4 text-ai-purple" />}
                  text="AI-powered positioning"
                />
                <ValueCard
                  icon={<Shield className="h-4 w-4 text-creator-green" />}
                  text="Professional recognition"
                />
                <ValueCard
                  icon={<TrendingUp className="h-4 w-4 text-amber-gold" />}
                  text="Brand partnerships"
                />
              </div>
            </div>

            <div className="p-6">
              <div className="mb-4 flex gap-1 rounded-[var(--form-radius)] bg-bg-card p-1">
                <button
                  onClick={() => setTab("create")}
                  className={`flex-1 rounded-[calc(var(--form-radius)-4px)] py-2 text-xs font-medium transition-colors ${
                    tab === "create"
                      ? "bg-creator-green text-text-primary"
                      : "text-text-secondary"
                  }`}
                >
                  Create account
                </button>
                <button
                  onClick={() => setTab("login")}
                  className={`flex-1 rounded-[calc(var(--form-radius)-4px)] py-2 text-xs font-medium transition-colors ${
                    tab === "login"
                      ? "bg-creator-green text-text-primary"
                      : "text-text-secondary"
                  }`}
                >
                  Sign in
                </button>
              </div>

              {tab === "create" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      className={INPUT_CLS}
                    />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className={INPUT_CLS}
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 characters)"
                    className={INPUT_CLS}
                  />
                  {error && (
                    <p className="text-xs text-brand-red">{error}</p>
                  )}
                  <button
                    onClick={handleCreate}
                    disabled={loading || !firstName || !email || !password}
                    className="flex w-full items-center justify-center gap-2 rounded-[var(--form-radius)] bg-creator-green py-2.5 text-sm font-medium text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Create account
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className={INPUT_CLS}
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className={INPUT_CLS}
                  />
                  {error && (
                    <p className="text-xs text-brand-red">{error}</p>
                  )}
                  <button
                    onClick={handleLogin}
                    disabled={loading || !email || !password}
                    className="flex w-full items-center justify-center gap-2 rounded-[var(--form-radius)] bg-creator-green py-2.5 text-sm font-medium text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Sign in
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ValueCard({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-[var(--form-radius)] bg-bg-card p-3 text-center">
      {icon}
      <span className="text-[10px] text-text-secondary">{text}</span>
    </div>
  );
}
