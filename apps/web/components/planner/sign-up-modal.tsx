"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/db/supabase-browser";
import { usePlannerStore } from "@/lib/planner/store";
import { Globe, BarChart3, MessageSquare, X, CheckCircle2 } from "lucide-react";
import { trackSignupModalShown, trackSignupSuccess, identifyUser } from "@/lib/analytics/events";

type Tab = "create" | "login";

interface SignUpModalProps {
  open: boolean;
  onClose: () => void;
}

const UNLOCK_CARDS = [
  {
    icon: Globe,
    title: "Live product profile page",
    desc: "Visible to creators on Bridgr with full interaction layer",
    tag: "Included",
  },
  {
    icon: BarChart3,
    title: "Market intelligence report",
    desc: "PDF export with all 8 profile sections and insights",
    tag: "Included",
  },
  {
    icon: MessageSquare,
    title: "Creator signals dashboard",
    desc: "Likes, comments, buy intent, collaboration requests",
    tag: "Included",
  },
];

export function SignUpModal({ open, onClose }: SignUpModalProps) {
  const router = useRouter();
  const modalRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("create");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [productId, setProductId] = useState<string | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const stepData = usePlannerStore((s) => s.stepData);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, handleKeyDown]);

  useEffect(() => {
    if (open) {
      trackSignupModalShown();
      if (modalRef.current) {
        const first = modalRef.current.querySelector<HTMLElement>(
          'input, button[type="submit"]'
        );
        first?.focus();
      }
    }
  }, [open, tab]);

  if (!open) return null;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createSupabaseBrowser();

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName },
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });

    if (signUpError) {
      if (signUpError.message.toLowerCase().includes("already")) {
        setTab("login");
        setError("Looks like you already have an account. Log in to continue.");
      } else {
        setError(signUpError.message + ". Please check your details and try again.");
      }
      setLoading(false);
      return;
    }

    const user = authData.user;
    if (!user) {
      setError("Account created. Check your email for the confirmation link, then log in.");
      setLoading(false);
      return;
    }

    const { error: userError } = await supabase.from("users").upsert(
      { id: user.id, email: user.email!, role: "brand" as const },
      { onConflict: "id" }
    );

    if (userError) {
      setError("Account created but profile setup failed. Please log in and try again.");
      setLoading(false);
      return;
    }

    const { data: brand, error: brandError } = await supabase
      .from("brands")
      .insert({
        user_id: user.id,
        company_name: `${firstName} ${lastName}`.trim() || "My Brand",
        founder_name: `${firstName} ${lastName}`.trim(),
        category: stepData.step1.productCategory || "skincare",
        location: stepData.step1.primaryMarket || "United Kingdom",
      })
      .select("id")
      .single();

    if (brandError || !brand) {
      setError("Could not create your brand profile. Please try again.");
      setLoading(false);
      return;
    }

    const productName = stepData.step3.productName || "Untitled Product";
    const slug = productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      + "-" + Date.now().toString(36);

    const { data: product, error: productError } = await supabase
      .from("products")
      .insert({
        brand_id: brand.id,
        name: productName,
        slug,
        description: stepData.step1.productDescription || "",
        category: stepData.step1.productCategory || "skincare",
        retail_price_pence: stepData.step1.retailPrice
          ? Math.round(stepData.step1.retailPrice * 100)
          : 0,
        target_age_min: stepData.step2.ageMin,
        target_age_max: stepData.step2.ageMax,
        target_gender: stepData.step2.primaryGender || null,
        commission_rate_pct: stepData.step5.creatorCommissionRate,
        certifications: stepData.step1.complianceCertifications,
        status: "draft" as const,
      })
      .select("id")
      .single();

    if (productError || !product) {
      setError("Brand created but product setup failed. Please continue in the editor.");
      setLoading(false);
      return;
    }

    setProductId(product.id);
    setSuccess(true);
    setLoading(false);
    identifyUser(user.id, { email: user.email, role: "brand" });
    trackSignupSuccess({ role: "brand" });
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createSupabaseBrowser();
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      setError(loginError.message + ". Please check your credentials.");
      setLoading(false);
      return;
    }

    setLoading(false);
    router.push("/brand/dashboard");
    router.refresh();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg-base/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Sign up to publish your profile"
        className="relative mx-4 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--form-border-color)] bg-bg-panel p-8"
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-text-muted hover:text-text-primary"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {success ? (
          <div className="flex flex-col items-center py-8 text-center">
            <CheckCircle2 className="h-16 w-16 text-success-green" />
            <h2 className="mt-4 font-serif text-2xl font-bold text-text-primary">
              Account created!
            </h2>
            <p className="mt-2 text-text-secondary">
              Your brand profile and product have been created from your planner data.
            </p>
            <button
              onClick={() => {
                router.push(
                  productId
                    ? `/brand/product/${productId}/edit`
                    : "/brand/dashboard"
                );
                router.refresh();
              }}
              className="mt-6 rounded-[var(--form-radius)] bg-brand-red px-6 py-3 font-semibold text-text-primary transition-opacity hover:opacity-90"
            >
              Go to profile editor
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8 text-center">
              <p className="font-mono text-xs uppercase tracking-widest text-amber-gold">
                Your profile is ready
              </p>
              <h2 className="mt-3 font-serif text-2xl font-bold text-text-primary md:text-3xl">
                Publish your product. Export your intelligence.
              </h2>
            </div>

            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {UNLOCK_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-[var(--form-border-color)] bg-bg-card p-4"
                >
                  <card.icon className="h-6 w-6 text-amber-gold" />
                  <h3 className="mt-3 text-sm font-semibold text-text-primary">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-text-secondary">{card.desc}</p>
                  <span className="mt-3 inline-block font-mono text-xs text-success-green">
                    {card.tag}
                  </span>
                </div>
              ))}
            </div>

            <div className="mb-6 flex border-b border-[var(--form-border-color)]">
              <button
                type="button"
                onClick={() => { setTab("create"); setError(null); }}
                className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                  tab === "create"
                    ? "border-b-2 border-amber-gold text-text-primary"
                    : "text-text-muted hover:text-text-secondary"
                }`}
              >
                Create account
              </button>
              <button
                type="button"
                onClick={() => { setTab("login"); setError(null); }}
                className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                  tab === "login"
                    ? "border-b-2 border-amber-gold text-text-primary"
                    : "text-text-muted hover:text-text-secondary"
                }`}
              >
                Log in
              </button>
            </div>

            {error && (
              <p className="mb-4 rounded-[var(--form-radius)] bg-brand-red/10 px-4 py-2 text-sm text-brand-red">
                {error}
              </p>
            )}

            {tab === "create" ? (
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary">
                      First name
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary">
                      Last name
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary">
                    Work email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
                    placeholder="you@company.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
                    placeholder="At least 8 characters"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-[var(--form-radius)] bg-brand-red px-4 py-3 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? "Creating account..." : "Create account and publish profile"}
                </button>
                <p className="text-center text-xs text-text-muted">
                  By creating an account you agree to Bridgr&apos;s Terms of Service and Privacy Policy
                </p>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-[var(--form-radius)] bg-brand-red px-4 py-3 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? "Logging in..." : "Log in and continue"}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
