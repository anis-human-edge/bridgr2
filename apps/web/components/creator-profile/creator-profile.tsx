"use client";

import Image from "next/image";
import Link from "next/link";
import {
  User,
  MapPin,
  ExternalLink,
  MessageCircle,
  Package,
  Pencil,
} from "lucide-react";

type CreatorData = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  strengthPitch: string | null;
  categories: string[];
  subNiches: string[];
  contentApproaches: string[];
  contentFormat: string | null;
  creatorRole: string | null;
  authorityPillar: string | null;
};

type Platform = {
  platform: string;
  handle: string;
  followerRange: string;
};

export function CreatorProfile({
  creator,
  platforms,
  featuredUrls,
  stats,
  showExactFollowers,
  isBrand,
  isOwner,
}: {
  creator: CreatorData;
  platforms: Platform[];
  featuredUrls: string[];
  stats: { reviews: number; productsEngaged: number };
  showExactFollowers: boolean;
  isBrand: boolean;
  isOwner: boolean;
}) {
  const roleLabel =
    creator.creatorRole === "ugc"
      ? "UGC Creator"
      : creator.creatorRole === "influencer"
        ? "Influencer"
        : creator.creatorRole === "hybrid"
          ? "Hybrid Creator"
          : null;

  return (
    <main className="min-h-screen bg-bg-base">
      {/* Header */}
      <div className="border-b border-[var(--form-border-color)] bg-bg-panel">
        <div className="mx-auto max-w-4xl px-6 py-10">
          <div className="flex items-start gap-6">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-bg-card">
              {creator.avatarUrl ? (
                <Image
                  src={creator.avatarUrl}
                  alt={creator.displayName}
                  width={80}
                  height={80}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <User className="h-8 w-8 text-text-muted" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <h1 className="font-serif text-2xl font-bold text-text-primary">
                  {creator.displayName}
                </h1>
                {isOwner && (
                  <Link
                    href="/creator/profile/edit"
                    className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] p-1.5 text-text-muted transition-colors hover:text-text-primary"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {roleLabel && (
                  <span className="rounded-full bg-creator-green/10 px-2.5 py-0.5 text-xs font-medium text-creator-green">
                    {roleLabel}
                  </span>
                )}
                {creator.location && (
                  <span className="flex items-center gap-1 text-xs text-text-secondary">
                    <MapPin className="h-3 w-3" />
                    {creator.location}
                  </span>
                )}
                {creator.authorityPillar && (
                  <span className="rounded-full bg-ai-purple/10 px-2.5 py-0.5 text-xs text-ai-purple">
                    {creator.authorityPillar}
                  </span>
                )}
              </div>

              {creator.bio && (
                <p className="mt-3 text-sm text-text-secondary">
                  {creator.bio}
                </p>
              )}

              {creator.strengthPitch && (
                <p className="mt-2 text-sm italic text-text-secondary">
                  {creator.strengthPitch}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main content */}
          <div className="space-y-8 lg:col-span-2">
            {/* Categories + style */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Niche + content
              </h2>
              <div className="flex flex-wrap gap-2">
                {creator.categories.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-creator-green/10 px-3 py-1 text-xs font-medium text-creator-green"
                  >
                    {c}
                  </span>
                ))}
                {creator.subNiches.map((n) => (
                  <span
                    key={n}
                    className="rounded-full bg-bg-card px-3 py-1 text-xs text-text-secondary"
                  >
                    {n}
                  </span>
                ))}
              </div>
              {creator.contentApproaches.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {creator.contentApproaches.map((a) => (
                    <span
                      key={a}
                      className="rounded-full border border-[var(--form-border-color)] px-2.5 py-0.5 text-[10px] text-text-secondary"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Featured content */}
            {featuredUrls.length > 0 && (
              <section>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Featured content
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {featuredUrls.map((url, i) => (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-3 text-xs text-text-secondary transition-colors hover:border-creator-green/30 hover:text-text-primary"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span className="min-w-0 truncate">{url}</span>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Contribution stats */}
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Contribution stats
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
                  <MessageCircle className="h-5 w-5 text-text-muted" />
                  <p className="mt-2 font-mono text-xl font-bold text-text-primary">
                    {stats.reviews}
                  </p>
                  <p className="text-xs text-text-secondary">Reviews posted</p>
                </div>
                <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
                  <Package className="h-5 w-5 text-text-muted" />
                  <p className="mt-2 font-mono text-xl font-bold text-text-primary">
                    {stats.productsEngaged}
                  </p>
                  <p className="text-xs text-text-secondary">
                    Products engaged
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Platform presence */}
            {platforms.length > 0 && (
              <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Platforms
                </h3>
                <div className="space-y-2">
                  {platforms.map((p, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-text-primary">
                        {p.platform}{" "}
                        {p.handle && (
                          <span className="text-text-muted">{p.handle}</span>
                        )}
                      </span>
                      <span className="font-mono text-text-secondary">
                        {showExactFollowers
                          ? p.followerRange
                          : p.followerRange || "Not disclosed"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Content format */}
            {creator.contentFormat && (
              <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Primary format
                </h3>
                <p className="text-sm text-text-primary">
                  {creator.contentFormat.replace("_", " ")}
                </p>
              </div>
            )}

            {/* Request collaboration (brand only) */}
            {isBrand && !isOwner && (
              <button className="w-full rounded-[var(--form-radius)] bg-brand-red py-3 text-sm font-medium text-text-primary transition-opacity hover:opacity-90">
                Request collaboration
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
