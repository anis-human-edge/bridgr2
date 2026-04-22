"use client";

import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/db/supabase-browser";
import type { Enums } from "@bridgr/types";

const ROLE_STYLES: Record<
  string,
  { label: string; className: string }
> = {
  brand: { label: "Brand", className: "bg-brand-red" },
  creator: { label: "Creator", className: "bg-creator-green" },
  manager: { label: "Manager", className: "bg-manager-amber" },
};

export function AuthNav({
  email,
  role,
}: {
  email: string;
  role: Enums<"user_role"> | null;
}) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createSupabaseBrowser();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const roleStyle = role ? ROLE_STYLES[role] : null;

  return (
    <nav className="flex items-center justify-between border-b border-[var(--form-border-color)] bg-bg-panel px-6 py-3">
      <span className="font-serif text-lg font-bold text-text-primary">
        Bridgr
      </span>

      <div className="flex items-center gap-4">
        <span className="text-sm text-text-secondary">{email}</span>

        {roleStyle && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium text-text-primary ${roleStyle.className}`}
          >
            {roleStyle.label}
          </span>
        )}

        <button
          onClick={handleSignOut}
          className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
