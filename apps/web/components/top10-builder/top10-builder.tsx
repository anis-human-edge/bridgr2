"use client";

import { useState } from "react";

type ProductScore = {
  id: string;
  product_id: string;
  ai_score: number | null;
  engagement_score: number | null;
  composite_score: number | null;
  overall_rank: number | null;
  top10_eligible: boolean;
  top10_featured: boolean;
  score_locked: boolean;
  products: {
    name: string;
    category: string;
    retail_price_pence: number;
    brands: { company_name: string } | null;
  } | null;
};

type CreatorScore = {
  id: string;
  creator_id: string;
  contribution_score: number | null;
  relevance_score: number | null;
  composite_score: number | null;
  overall_rank: number | null;
  tier: string;
  top10_featured: boolean;
  score_locked: boolean;
  creators: {
    display_name: string;
    product_categories: string[];
  } | null;
};

type Props = {
  cycleId: string;
  cycleStage: string;
  productScores: ProductScore[];
  creatorScores: CreatorScore[];
  isPublished: boolean;
};

const MAX_REORDER_DISTANCE = 2;

export function Top10Builder({
  cycleId,
  cycleStage,
  productScores: initialProducts,
  creatorScores: initialCreators,
  isPublished: initialPublished,
}: Props) {
  const [products, setProducts] = useState(
    initialProducts.slice(0, 10).map((p, i) => ({
      ...p,
      computedRank: p.overall_rank ?? i + 1,
      currentRank: p.overall_rank ?? i + 1,
    }))
  );
  const [creators, setCreators] = useState(
    initialCreators.slice(0, 10).map((c, i) => ({
      ...c,
      computedRank: c.overall_rank ?? i + 1,
      currentRank: c.overall_rank ?? i + 1,
    }))
  );
  const [isPublished, setIsPublished] = useState(initialPublished);
  const [showConfirm, setShowConfirm] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function moveItem<T extends { computedRank: number; currentRank: number }>(
    list: T[],
    index: number,
    direction: "up" | "down"
  ): T[] | null {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= list.length) return null;

    const updated = [...list];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];

    const reranked = updated.map((item, i) => ({
      ...item,
      currentRank: i + 1,
    }));

    const violation = reranked.find(
      (item) => Math.abs(item.currentRank - item.computedRank) > MAX_REORDER_DISTANCE
    );
    if (violation) {
      setError(
        `Cannot move more than ${MAX_REORDER_DISTANCE} positions from computed rank`
      );
      return null;
    }

    setError(null);
    return reranked;
  }

  function moveProduct(index: number, direction: "up" | "down") {
    const result = moveItem(products, index, direction);
    if (result) setProducts(result);
  }

  function moveCreator(index: number, direction: "up" | "down") {
    const result = moveItem(creators, index, direction);
    if (result) setCreators(result);
  }

  async function saveOrder(type: "product" | "creator") {
    setSaving(true);
    setError(null);
    const items = type === "product" ? products : creators;
    try {
      const res = await fetch(`/api/cycles/${cycleId}/top10/reorder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          items: items.map((item) => ({
            id: item.id,
            newRank: item.currentRank,
            computedRank: item.computedRank,
          })),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to save order");
      }
    } catch {
      setError("Network error saving order");
    } finally {
      setSaving(false);
    }
  }

  async function publishTop10() {
    setPublishing(true);
    setError(null);
    try {
      const res = await fetch(`/api/cycles/${cycleId}/top10/publish`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to publish");
        return;
      }
      setIsPublished(true);
      setShowConfirm(false);
    } catch {
      setError("Network error publishing Top 10");
    } finally {
      setPublishing(false);
    }
  }

  if (isPublished) {
    return (
      <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8 text-center">
        <p className="text-lg font-semibold text-manager-amber">
          Top 10 Published
        </p>
        <p className="mt-2 text-text-secondary">
          Scores are locked. The public Top 10 page is live.
        </p>
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <RankList
            title="Top 10 Products"
            items={products.map((p) => ({
              rank: p.currentRank,
              name: p.products?.name ?? "Unknown product",
              subtitle: p.products?.brands?.company_name ?? "",
              score: p.composite_score,
            }))}
          />
          <RankList
            title="Top 10 Creators"
            items={creators.map((c) => ({
              rank: c.currentRank,
              name: c.creators?.display_name ?? "Unknown creator",
              subtitle: c.creators?.product_categories?.join(", ") ?? "",
              score: c.composite_score,
            }))}
          />
        </div>
      </div>
    );
  }

  const canPublish = cycleStage === "top10";

  return (
    <>
      {error && (
        <div className="mb-4 rounded-[var(--form-radius)] border border-[var(--brand-red)] bg-[var(--brand-red)]/10 p-4 text-sm text-[var(--brand-red)]">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-manager-amber">
              Top 10 Products
            </h2>
            <button
              onClick={() => saveOrder("product")}
              disabled={saving}
              className="rounded-[var(--form-radius)] bg-manager-amber px-4 py-2 text-sm font-medium text-bg-base transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Order"}
            </button>
          </div>
          <div className="space-y-2">
            {products.map((product, index) => (
              <ReorderCard
                key={product.id}
                rank={product.currentRank}
                computedRank={product.computedRank}
                name={product.products?.name ?? "Unknown"}
                subtitle={product.products?.brands?.company_name ?? ""}
                score={product.composite_score}
                breakdown={`AI: ${product.ai_score?.toFixed(1) ?? "N/A"} | Engagement: ${product.engagement_score?.toFixed(1) ?? "N/A"}`}
                onMoveUp={index > 0 ? () => moveProduct(index, "up") : undefined}
                onMoveDown={
                  index < products.length - 1
                    ? () => moveProduct(index, "down")
                    : undefined
                }
              />
            ))}
            {products.length === 0 && (
              <p className="py-8 text-center text-text-muted">
                No product scores computed yet. Run scoring first.
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-manager-amber">
              Top 10 Creators
            </h2>
            <button
              onClick={() => saveOrder("creator")}
              disabled={saving}
              className="rounded-[var(--form-radius)] bg-manager-amber px-4 py-2 text-sm font-medium text-bg-base transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Order"}
            </button>
          </div>
          <div className="space-y-2">
            {creators.map((creator, index) => (
              <ReorderCard
                key={creator.id}
                rank={creator.currentRank}
                computedRank={creator.computedRank}
                name={creator.creators?.display_name ?? "Unknown"}
                subtitle={
                  creator.creators?.product_categories?.join(", ") ?? ""
                }
                score={creator.composite_score}
                breakdown={`Contribution: ${creator.contribution_score?.toFixed(1) ?? "N/A"} | Relevance: ${creator.relevance_score?.toFixed(1) ?? "N/A"}`}
                onMoveUp={
                  index > 0 ? () => moveCreator(index, "up") : undefined
                }
                onMoveDown={
                  index < creators.length - 1
                    ? () => moveCreator(index, "down")
                    : undefined
                }
              />
            ))}
            {creators.length === 0 && (
              <p className="py-8 text-center text-text-muted">
                No creator scores computed yet. Run scoring first.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        {canPublish ? (
          <button
            onClick={() => setShowConfirm(true)}
            className="rounded-[var(--form-radius)] bg-manager-amber px-8 py-3 text-lg font-semibold text-bg-base transition-opacity hover:opacity-90"
          >
            Publish Top 10
          </button>
        ) : (
          <p className="text-text-muted">
            Cycle must be in &quot;top10&quot; stage to publish. Current stage:{" "}
            {cycleStage}
          </p>
        )}
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-8">
            <h3 className="text-xl font-bold text-manager-amber">
              Confirm Publication
            </h3>
            <p className="mt-4 text-text-secondary">
              This action is irreversible. Once published:
            </p>
            <ul className="mt-2 space-y-1 text-sm text-text-secondary">
              <li>All scores will be permanently locked</li>
              <li>No further overrides will be accepted</li>
              <li>The public Top 10 page goes live immediately</li>
              <li>Featured brands and creators will be notified</li>
            </ul>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-card"
              >
                Cancel
              </button>
              <button
                onClick={publishTop10}
                disabled={publishing}
                className="flex-1 rounded-[var(--form-radius)] bg-manager-amber px-4 py-2 text-sm font-semibold text-bg-base transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {publishing ? "Publishing..." : "Confirm Publish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ReorderCard({
  rank,
  computedRank,
  name,
  subtitle,
  score,
  breakdown,
  onMoveUp,
  onMoveDown,
}: {
  rank: number;
  computedRank: number;
  name: string;
  subtitle: string;
  score: number | null;
  breakdown: string;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const moved = rank !== computedRank;
  return (
    <div className="flex items-center gap-3 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
      <div className="flex flex-col gap-1">
        <button
          onClick={onMoveUp}
          disabled={!onMoveUp}
          className="text-text-muted transition-colors hover:text-manager-amber disabled:opacity-30"
          aria-label="Move up"
        >
          &#9650;
        </button>
        <button
          onClick={onMoveDown}
          disabled={!onMoveDown}
          className="text-text-muted transition-colors hover:text-manager-amber disabled:opacity-30"
          aria-label="Move down"
        >
          &#9660;
        </button>
      </div>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-manager-amber/20 text-lg font-bold text-manager-amber">
        {rank}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-text-primary">{name}</p>
        <p className="truncate text-sm text-text-secondary">{subtitle}</p>
        <p className="font-mono text-xs text-text-muted">{breakdown}</p>
      </div>
      <div className="text-right">
        <p className="font-mono text-lg font-bold text-manager-amber">
          {score?.toFixed(1) ?? "N/A"}
        </p>
        {moved && (
          <p className="text-xs text-text-muted">
            was #{computedRank}
          </p>
        )}
      </div>
    </div>
  );
}

function RankList({
  title,
  items,
}: {
  title: string;
  items: Array<{
    rank: number;
    name: string;
    subtitle: string;
    score: number | null;
  }>;
}) {
  return (
    <div>
      <h3 className="mb-3 text-lg font-semibold text-manager-amber">{title}</h3>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-3"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-manager-amber/20 text-sm font-bold text-manager-amber">
              {item.rank}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-text-primary">
                {item.name}
              </p>
              <p className="truncate text-xs text-text-secondary">
                {item.subtitle}
              </p>
            </div>
            <p className="font-mono text-sm font-bold text-manager-amber">
              {item.score?.toFixed(1) ?? "N/A"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
