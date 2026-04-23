"use client";

import { useState, useEffect } from "react";

type ProductMatch = {
  id: string;
  name: string;
  commissionRatePct: number;
  category: string;
  myComment: string | null;
};

type BrandMatch = {
  matchId: string;
  brandName: string;
  products: ProductMatch[];
};

type Props = {
  cycleName: string;
  matches: BrandMatch[];
};

export function CreatorEventNight({ cycleName, matches }: Props) {
  const [clock, setClock] = useState(new Date());
  const [interested, setInterested] = useState<Set<string>>(new Set());

  useEffect(() => {
    const interval = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  function markInterested(matchId: string) {
    setInterested((prev) => new Set(prev).add(matchId));
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <header className="sticky top-0 z-10 border-b border-[var(--form-border-color)] bg-bg-panel px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-creator-green">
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
        <h2 className="mb-4 text-lg font-semibold text-text-primary">
          Brands at Tonight&apos;s Event
        </h2>

        {matches.length === 0 ? (
          <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6 text-center">
            <p className="text-text-secondary">
              No brand matches for tonight. Explore the pool to build your
              profile for the next cycle.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((brand) => (
              <div
                key={brand.matchId}
                className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4"
              >
                <p className="text-sm font-medium uppercase tracking-wider text-text-muted">
                  {brand.brandName}
                </p>

                <div className="mt-3 space-y-3">
                  {brand.products.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-3"
                    >
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="font-serif font-semibold text-text-primary">
                            {product.name}
                          </p>
                          <p className="text-sm text-text-secondary">
                            {product.category} &middot; {product.commissionRatePct}%
                            commission
                          </p>
                        </div>
                      </div>

                      {product.myComment && (
                        <div className="mt-2 rounded-[var(--form-radius)] bg-creator-green/10 p-2">
                          <p className="text-xs font-medium text-creator-green">
                            Why I was interested:
                          </p>
                          <p className="mt-1 text-sm text-text-secondary">
                            &quot;{product.myComment}&quot;
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => markInterested(brand.matchId)}
                  disabled={interested.has(brand.matchId)}
                  className={`mt-3 w-full rounded-[var(--form-radius)] px-4 py-2 text-sm font-medium transition-opacity ${
                    interested.has(brand.matchId)
                      ? "bg-creator-green/20 text-creator-green"
                      : "bg-creator-green text-white hover:opacity-90"
                  }`}
                >
                  {interested.has(brand.matchId)
                    ? "Interest sent"
                    : "I'm interested"}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
