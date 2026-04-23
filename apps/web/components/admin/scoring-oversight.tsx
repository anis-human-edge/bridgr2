"use client";

import { useState } from "react";

type ProductScoreItem = {
  id: string;
  productId: string;
  name: string;
  category: string;
  brandName: string;
  aiScore: number | null;
  engagementScore: number | null;
  compositeScore: number | null;
  rank: number | null;
  locked: boolean;
  featured: boolean;
};

type CreatorScoreItem = {
  id: string;
  creatorId: string;
  name: string;
  categories: string[];
  contributionScore: number | null;
  relevanceScore: number | null;
  compositeScore: number | null;
  rank: number | null;
  tier: string;
  locked: boolean;
  featured: boolean;
};

type Override = {
  id: string;
  targetType: string;
  targetId: string;
  fieldName: string;
  originalScore: number | null;
  overrideScore: number | null;
  reason: string;
  managerEmail: string;
  createdAt: string;
};

type Props = {
  cycleId: string;
  locked: boolean;
  productScores: ProductScoreItem[];
  creatorScores: CreatorScoreItem[];
  overrides: Override[];
};

export function ScoringOversight({
  cycleId,
  locked,
  productScores,
  creatorScores,
  overrides,
}: Props) {
  const [tab, setTab] = useState<"products" | "creators" | "audit">("products");
  const [overrideForm, setOverrideForm] = useState<{
    targetType: string;
    targetId: string;
    fieldName: string;
    currentScore: number;
  } | null>(null);
  const [overrideScore, setOverrideScore] = useState(0);
  const [overrideReason, setOverrideReason] = useState("");

  async function submitOverride() {
    if (!overrideForm || overrideReason.length < 50) return;
    await fetch("/api/scores/override", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cycleId,
        targetType: overrideForm.targetType,
        targetId: overrideForm.targetId,
        fieldName: overrideForm.fieldName,
        overrideScore,
        reason: overrideReason,
      }),
    });
    setOverrideForm(null);
    window.location.reload();
  }

  return (
    <>
      <div className="mb-6 flex gap-2 border-b border-[var(--form-border-color)]">
        {(["products", "creators", "audit"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
              tab === t
                ? "border-b-2 border-manager-amber text-manager-amber"
                : "text-text-muted hover:text-text-secondary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <div className="space-y-2">
          {productScores.map((s) => (
            <div
              key={s.id}
              className={`flex items-center justify-between rounded-[var(--form-radius)] border bg-bg-card p-4 ${
                s.featured
                  ? "border-manager-amber/50"
                  : "border-[var(--form-border-color)]"
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">
                  #{s.rank} {s.name}
                  {s.featured && (
                    <span className="ml-2 text-xs text-manager-amber">
                      TOP 10
                    </span>
                  )}
                </p>
                <p className="text-sm text-text-secondary">
                  {s.brandName} | {s.category}
                </p>
              </div>
              <div className="flex items-center gap-4 font-mono text-sm">
                <span className="text-text-muted">
                  AI: {s.aiScore?.toFixed(1) ?? "N/A"}
                </span>
                <span className="text-text-muted">
                  Eng: {s.engagementScore?.toFixed(1) ?? "N/A"}
                </span>
                <span className="font-bold text-manager-amber">
                  {s.compositeScore?.toFixed(1) ?? "N/A"}
                </span>
                {!s.locked && !locked && (
                  <button
                    onClick={() =>
                      setOverrideForm({
                        targetType: "product",
                        targetId: s.productId,
                        fieldName: "composite_score",
                        currentScore: s.compositeScore ?? 0,
                      })
                    }
                    className="rounded-[var(--form-radius)] border border-manager-amber px-2 py-1 text-xs text-manager-amber hover:bg-manager-amber/10"
                  >
                    Override
                  </button>
                )}
                {s.locked && (
                  <span className="text-xs text-text-muted">Locked</span>
                )}
              </div>
            </div>
          ))}
          {productScores.length === 0 && (
            <p className="py-8 text-center text-text-muted">
              No product scores computed yet
            </p>
          )}
        </div>
      )}

      {tab === "creators" && (
        <div className="space-y-2">
          {creatorScores.map((s) => (
            <div
              key={s.id}
              className={`flex items-center justify-between rounded-[var(--form-radius)] border bg-bg-card p-4 ${
                s.featured
                  ? "border-manager-amber/50"
                  : "border-[var(--form-border-color)]"
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">
                  #{s.rank} {s.name}
                  {s.featured && (
                    <span className="ml-2 text-xs text-manager-amber">
                      TOP 10
                    </span>
                  )}
                </p>
                <p className="text-sm text-text-secondary">
                  {s.categories.join(", ")} |{" "}
                  {s.tier === "recognised"
                    ? "Recognised"
                    : s.tier === "active"
                      ? "Active"
                      : "New"}
                </p>
              </div>
              <div className="flex items-center gap-4 font-mono text-sm">
                <span className="text-text-muted">
                  Contrib: {s.contributionScore?.toFixed(1) ?? "N/A"}
                </span>
                <span className="text-text-muted">
                  Rel: {s.relevanceScore?.toFixed(1) ?? "N/A"}
                </span>
                <span className="font-bold text-manager-amber">
                  {s.compositeScore?.toFixed(1) ?? "N/A"}
                </span>
                {!s.locked && !locked && (
                  <button
                    onClick={() =>
                      setOverrideForm({
                        targetType: "creator",
                        targetId: s.creatorId,
                        fieldName: "composite_score",
                        currentScore: s.compositeScore ?? 0,
                      })
                    }
                    className="rounded-[var(--form-radius)] border border-manager-amber px-2 py-1 text-xs text-manager-amber hover:bg-manager-amber/10"
                  >
                    Override
                  </button>
                )}
                {s.locked && (
                  <span className="text-xs text-text-muted">Locked</span>
                )}
              </div>
            </div>
          ))}
          {creatorScores.length === 0 && (
            <p className="py-8 text-center text-text-muted">
              No creator scores computed yet
            </p>
          )}
        </div>
      )}

      {tab === "audit" && (
        <div className="space-y-2">
          {overrides.map((o) => (
            <div
              key={o.id}
              className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-primary">
                  {o.targetType} | {o.fieldName}
                </p>
                <p className="font-mono text-xs text-text-muted">
                  {new Date(o.createdAt).toLocaleString("en-GB")}
                </p>
              </div>
              <p className="mt-1 font-mono text-sm text-manager-amber">
                {o.originalScore?.toFixed(1) ?? "N/A"} &rarr;{" "}
                {o.overrideScore?.toFixed(1) ?? "N/A"}
              </p>
              <p className="mt-1 text-sm text-text-secondary">{o.reason}</p>
              <p className="mt-1 text-xs text-text-muted">By: {o.managerEmail}</p>
            </div>
          ))}
          {overrides.length === 0 && (
            <p className="py-8 text-center text-text-muted">
              No overrides recorded
            </p>
          )}
        </div>
      )}

      {overrideForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-6">
            <h3 className="text-lg font-bold text-manager-amber">
              Score Override
            </h3>
            <p className="mt-2 text-sm text-text-muted">
              Current: {overrideForm.currentScore.toFixed(1)}
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm text-text-secondary">
                  New score: {overrideScore}
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={overrideScore}
                  onChange={(e) => setOverrideScore(Number(e.target.value))}
                  className="w-full accent-[var(--manager-amber)]"
                />
              </div>
              <textarea
                placeholder="Reason (minimum 50 characters)"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                rows={3}
                className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
              />
              <p className="text-xs text-text-muted">
                {overrideReason.length}/50 characters minimum
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setOverrideForm(null)}
                  className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-4 py-2 text-sm text-text-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={submitOverride}
                  disabled={overrideReason.length < 50}
                  className="flex-1 rounded-[var(--form-radius)] bg-manager-amber px-4 py-2 text-sm font-medium text-bg-base disabled:opacity-50"
                >
                  Apply Override
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
