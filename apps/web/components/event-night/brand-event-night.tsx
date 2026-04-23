"use client";

import { useState, useEffect } from "react";

type MatchedCreator = {
  matchId: string;
  creatorId: string;
  displayName: string;
  avatarUrl: string | null;
  categories: string[];
};

type Product = {
  id: string;
  name: string;
  commissionRatePct: number;
};

type Interaction = {
  creatorId: string;
  productName: string;
  type: string;
  commentText: string | null;
  createdAt: string;
};

type Props = {
  cycleName: string;
  cycleId: string;
  matches: MatchedCreator[];
  products: Product[];
  recentInteractions: Interaction[];
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatInteractionSummary(interaction: Interaction): string {
  switch (interaction.type) {
    case "comment":
      return `Left a comment on ${interaction.productName} ${formatTimeAgo(interaction.createdAt)}`;
    case "like":
      return `Liked ${interaction.productName} ${formatTimeAgo(interaction.createdAt)}`;
    case "buy_intent":
      return `Expressed buy intent for ${interaction.productName} ${formatTimeAgo(interaction.createdAt)}`;
    case "promote_intent":
      return `Wants to promote ${interaction.productName} ${formatTimeAgo(interaction.createdAt)}`;
    default:
      return `Engaged with ${interaction.productName} ${formatTimeAgo(interaction.createdAt)}`;
  }
}

export function BrandEventNight({
  cycleName,
  cycleId,
  matches,
  products,
  recentInteractions,
}: Props) {
  const [clock, setClock] = useState(new Date());
  const [dealForm, setDealForm] = useState<{
    creatorId: string;
    creatorName: string;
  } | null>(null);
  const [selectedProduct, setSelectedProduct] = useState(products[0]?.id ?? "");
  const [commission, setCommission] = useState(products[0]?.commissionRatePct ?? 10);
  const [quantity, setQuantity] = useState(1);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [deadline, setDeadline] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  function openDealForm(creator: MatchedCreator) {
    setDealForm({ creatorId: creator.creatorId, creatorName: creator.displayName });
    const product = products[0];
    if (product) {
      setSelectedProduct(product.id);
      setCommission(product.commissionRatePct);
    }
    setQuantity(1);
    setPlatforms([]);
    setDeadline("");
    setSuccess(null);
  }

  async function submitDeal() {
    if (!dealForm || !selectedProduct || platforms.length === 0 || !deadline) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/events/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: dealForm.creatorId,
          productId: selectedProduct,
          cycleId,
          commissionRatePct: commission,
          contentCommitment: { quantity, platforms, deadline },
        }),
      });
      if (res.ok) {
        setSuccess(`Deal created with ${dealForm.creatorName}`);
        setDealForm(null);
      }
    } catch {
      // Network error handled silently
    } finally {
      setSubmitting(false);
    }
  }

  function togglePlatform(platform: string) {
    setPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  }

  const PLATFORM_OPTIONS = ["TikTok", "Instagram", "YouTube", "X", "Blog"];

  return (
    <div className="min-h-screen bg-bg-base">
      <header className="sticky top-0 z-10 border-b border-[var(--form-border-color)] bg-bg-panel px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-brand-red">
              Event Night
            </p>
            <p className="text-sm text-text-secondary">{cycleName}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl font-bold text-text-primary">
              {clock.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
      </header>

      <main className="px-4 py-6">
        {success && (
          <div className="mb-4 rounded-[var(--form-radius)] border border-[var(--creator-green)] bg-[var(--creator-green)]/10 p-3 text-sm text-[var(--creator-green)]">
            {success}
          </div>
        )}

        <h2 className="mb-4 text-lg font-semibold text-text-primary">
          Your Matched Creators
        </h2>

        {matches.length === 0 ? (
          <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6 text-center">
            <p className="text-text-secondary">
              No creator matches for tonight. Check back with the event team.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((creator) => {
              const interactions = recentInteractions.filter(
                (i) => i.creatorId === creator.creatorId
              );
              const latestInteraction = interactions[0];

              return (
                <div
                  key={creator.matchId}
                  className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-creator-green/20 text-lg font-bold text-creator-green">
                      {creator.displayName.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-text-primary">
                        {creator.displayName}
                      </p>
                      <p className="text-sm text-text-secondary">
                        {creator.categories.join(", ")}
                      </p>
                      {latestInteraction && (
                        <p className="mt-1 text-xs text-text-muted">
                          {formatInteractionSummary(latestInteraction)}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => openDealForm(creator)}
                    className="mt-3 w-full rounded-[var(--form-radius)] bg-brand-red px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  >
                    Start deal &rarr;
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {dealForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center">
          <div className="w-full max-w-md rounded-t-2xl border-t border-[var(--form-border-color)] bg-bg-panel p-6 sm:rounded-[var(--form-radius)] sm:border">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-primary">
                New Deal with {dealForm.creatorName}
              </h3>
              <button
                onClick={() => setDealForm(null)}
                className="text-text-muted hover:text-text-primary"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-text-secondary">
                  Product
                </label>
                <select
                  value={selectedProduct}
                  onChange={(e) => {
                    setSelectedProduct(e.target.value);
                    const p = products.find((p) => p.id === e.target.value);
                    if (p) setCommission(p.commissionRatePct);
                  }}
                  className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm text-text-secondary">
                  Commission: {commission}%
                </label>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={commission}
                  onChange={(e) => setCommission(Number(e.target.value))}
                  className="w-full accent-[var(--brand-red)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-text-secondary">
                  Content pieces
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-text-secondary">
                  Platforms
                </label>
                <div className="flex flex-wrap gap-2">
                  {PLATFORM_OPTIONS.map((platform) => (
                    <button
                      key={platform}
                      onClick={() => togglePlatform(platform)}
                      className={`rounded-full px-3 py-1 text-sm transition-colors ${
                        platforms.includes(platform)
                          ? "bg-brand-red text-white"
                          : "border border-[var(--form-border-color)] text-text-secondary hover:bg-bg-card"
                      }`}
                    >
                      {platform}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm text-text-secondary">
                  Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
                />
              </div>

              <button
                onClick={submitDeal}
                disabled={
                  submitting || !selectedProduct || platforms.length === 0 || !deadline
                }
                className="w-full rounded-[var(--form-radius)] bg-brand-red px-4 py-3 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Creating deal..." : "Confirm Deal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
