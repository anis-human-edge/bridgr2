"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Filter,
  Heart,
  MessageCircle,
  Bookmark,
  ChevronDown,
  Loader2,
  Package,
  X,
  ArrowUp,
} from "lucide-react";

type PoolProduct = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  heroImage: string | null;
  category: string;
  subcategory: string | null;
  pricePence: number;
  commissionPct: number;
  certifications: string[];
  brandName: string | null;
  createdAt: string;
};

type Filters = {
  skinConcern: string;
  priceMin: string;
  priceMax: string;
  commissionMin: string;
  certification: string;
  subcategory: string;
  newThisWeek: boolean;
};

const SKIN_CONCERNS = [
  "Acne", "Ageing", "Dryness", "Sensitivity", "Pigmentation",
  "Redness", "Oiliness", "Eczema", "Sun damage",
];

const CERTIFICATIONS = [
  "Cruelty-free", "Vegan", "Organic", "Dermatologically tested",
  "Fragrance-free", "Paraben-free",
];

export function ProductPool({ userId }: { userId: string }) {
  const [products, setProducts] = useState<PoolProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    skinConcern: "",
    priceMin: "",
    priceMax: "",
    commissionMin: "",
    certification: "",
    subcategory: "",
    newThisWeek: false,
  });

  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [commentOpen, setCommentOpen] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = useCallback(
    async (pageNum: number) => {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(pageNum));
      params.set("limit", "12");
      if (filters.skinConcern) params.set("skin_concern", filters.skinConcern);
      if (filters.priceMin) params.set("price_min", filters.priceMin);
      if (filters.priceMax) params.set("price_max", filters.priceMax);
      if (filters.commissionMin) params.set("commission_min", filters.commissionMin);
      if (filters.certification) params.set("certification", filters.certification);
      if (filters.subcategory) params.set("subcategory", filters.subcategory);
      if (filters.newThisWeek) params.set("new_this_week", "true");

      try {
        const res = await fetch(`/api/pool?${params}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products);
          setTotal(data.total);
          setPage(pageNum);
          setSearched(true);
        }
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  async function handleLike(productId: string) {
    if (likedIds.has(productId)) return;
    setLikedIds((prev) => new Set(prev).add(productId));
    await fetch(`/api/products/${productId}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
  }

  async function handleComment(productId: string) {
    if (!commentText.trim() || submitting) return;
    setSubmitting(true);
    await fetch(`/api/products/${productId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, text: commentText.trim() }),
    });
    setCommentText("");
    setCommentOpen(null);
    setSubmitting(false);
  }

  const totalPages = Math.ceil(total / 12);
  const hasActiveFilters = Object.values(filters).some((v) =>
    typeof v === "boolean" ? v : !!v
  );

  // Mobile swipe state
  const [mobileIdx, setMobileIdx] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  function handleTouchStart(e: React.TouchEvent) {
    touchStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  }

  function handleTouchEnd(e: React.TouchEvent, productId: string) {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;

    if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        handleLike(productId);
      }
      if (mobileIdx < products.length - 1) {
        setMobileIdx((i) => i + 1);
      }
    } else if (dy < -80 && Math.abs(dy) > Math.abs(dx)) {
      // Swipe up: navigate to full profile (handled by link)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Product Pool
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Discover products to review and promote
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 rounded-[var(--form-radius)] border px-4 py-2.5 text-sm transition-colors ${
            showFilters || hasActiveFilters
              ? "border-creator-green/30 bg-creator-green/5 text-creator-green"
              : "border-[var(--form-border-color)] bg-bg-card text-text-secondary hover:text-text-primary"
          }`}
        >
          <Filter className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="rounded-full bg-creator-green px-1.5 text-[10px] text-text-primary">
              {Object.values(filters).filter((v) =>
                typeof v === "boolean" ? v : !!v
              ).length}
            </span>
          )}
          <ChevronDown className={`h-3 w-3 transition-transform ${showFilters ? "rotate-180" : ""}`} />
        </button>

        <button
          onClick={() => fetchProducts(1)}
          disabled={loading}
          className="flex items-center gap-2 rounded-[var(--form-radius)] bg-creator-green px-5 py-2.5 text-sm font-medium text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Browse
        </button>
      </div>

      {showFilters && (
        <div className="mt-4 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <FilterSelect
              label="Skin concern"
              value={filters.skinConcern}
              onChange={(v) => setFilters({ ...filters, skinConcern: v })}
              options={SKIN_CONCERNS}
            />
            <FilterSelect
              label="Certification"
              value={filters.certification}
              onChange={(v) => setFilters({ ...filters, certification: v })}
              options={CERTIFICATIONS}
            />
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Min commission %
              </label>
              <input
                type="number"
                value={filters.commissionMin}
                onChange={(e) =>
                  setFilters({ ...filters, commissionMin: e.target.value })
                }
                placeholder="e.g. 10"
                min={0}
                max={50}
                className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-xs text-text-secondary">
                <input
                  type="checkbox"
                  checked={filters.newThisWeek}
                  onChange={(e) =>
                    setFilters({ ...filters, newThisWeek: e.target.checked })
                  }
                  className="accent-creator-green"
                />
                New this week only
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Desktop grid */}
      {!searched && !loading ? (
        <div className="mt-12 text-center">
          <Package className="mx-auto h-10 w-10 text-text-muted" />
          <p className="mt-4 text-sm font-medium text-text-primary">
            Browse the product pool
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Use filters to find products that match your audience
          </p>
        </div>
      ) : loading ? (
        <div className="mt-12 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-text-muted" />
        </div>
      ) : products.length === 0 ? (
        <div className="mt-12 text-center">
          <Package className="mx-auto h-10 w-10 text-text-muted" />
          <p className="mt-4 text-sm font-medium text-text-primary">
            No products match your filters
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Try adjusting your filters to see more products
          </p>
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-text-secondary">
            {total} product{total !== 1 ? "s" : ""} in the pool
          </p>

          {/* Desktop grid */}
          <div className="mt-4 hidden grid-cols-1 gap-4 md:grid md:grid-cols-2 xl:grid-cols-3">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                liked={likedIds.has(p.id)}
                onLike={() => handleLike(p.id)}
                onComment={() => setCommentOpen(p.id)}
              />
            ))}
          </div>

          {/* Mobile swipe stack */}
          <div className="mt-4 md:hidden">
            {mobileIdx < products.length ? (
              <div
                className="relative mx-auto max-w-[320px]"
                onTouchStart={handleTouchStart}
                onTouchEnd={(e) => handleTouchEnd(e, products[mobileIdx].id)}
              >
                <ProductCard
                  product={products[mobileIdx]}
                  liked={likedIds.has(products[mobileIdx].id)}
                  onLike={() => handleLike(products[mobileIdx].id)}
                  onComment={() => setCommentOpen(products[mobileIdx].id)}
                />
                <div className="mt-3 flex items-center justify-center gap-6 text-[10px] text-text-muted">
                  <span>← skip</span>
                  <span>like →</span>
                  <span className="flex items-center gap-1">
                    <ArrowUp className="h-2.5 w-2.5" /> view
                  </span>
                </div>
                <p className="mt-2 text-center font-mono text-[10px] text-text-muted">
                  {mobileIdx + 1} / {products.length}
                </p>
              </div>
            ) : (
              <p className="mt-8 text-center text-sm text-text-secondary">
                You have seen all products. Adjust your filters to find more.
              </p>
            )}
          </div>

          {/* Pagination (desktop) */}
          {totalPages > 1 && (
            <div className="mt-8 hidden items-center justify-center gap-2 md:flex">
              <button
                onClick={() => fetchProducts(page - 1)}
                disabled={page <= 1 || loading}
                className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-bg-card disabled:opacity-30"
              >
                Previous
              </button>
              <span className="font-mono text-xs text-text-secondary">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => fetchProducts(page + 1)}
                disabled={page >= totalPages || loading}
                className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-bg-card disabled:opacity-30"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Comment sheet */}
      {commentOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center">
          <div className="w-full max-w-md rounded-t-2xl border border-[var(--form-border-color)] bg-bg-panel p-6 md:rounded-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium text-text-primary">
                Add a comment
              </h3>
              <button
                onClick={() => {
                  setCommentOpen(null);
                  setCommentText("");
                }}
                className="text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share your thoughts on this product..."
              rows={4}
              className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
            />
            <button
              onClick={() => handleComment(commentOpen)}
              disabled={!commentText.trim() || submitting}
              className="mt-3 w-full rounded-[var(--form-radius)] bg-creator-green py-2.5 text-sm font-medium text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Posting..." : "Post comment"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({
  product,
  liked,
  onLike,
  onComment,
}: {
  product: PoolProduct;
  liked: boolean;
  onLike: () => void;
  onComment: () => void;
}) {
  const price = (product.pricePence / 100).toFixed(2);

  return (
    <div className="overflow-hidden rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card">
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-[4/3] bg-bg-panel">
          {product.heroImage ? (
            <Image
              src={product.heroImage}
              alt={product.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Package className="h-10 w-10 text-text-muted" />
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <Link href={`/product/${product.slug}`}>
              <p className="truncate font-serif text-sm font-semibold text-text-primary hover:underline">
                {product.name}
              </p>
            </Link>
            {product.brandName && (
              <p className="text-[10px] text-text-muted">
                by {product.brandName}
              </p>
            )}
          </div>
          <span className="shrink-0 rounded-full bg-creator-green/10 px-2 py-0.5 text-[10px] font-medium text-creator-green">
            {product.commissionPct}%
          </span>
        </div>

        {product.tagline && (
          <p className="mt-1.5 line-clamp-2 text-xs text-text-secondary">
            {product.tagline}
          </p>
        )}

        <div className="mt-2 flex items-center gap-2">
          <span className="font-mono text-xs text-text-primary">
            {"£"}{price}
          </span>
          {product.certifications.slice(0, 2).map((c) => (
            <span
              key={c}
              className="rounded-full bg-bg-panel px-1.5 py-0.5 text-[9px] text-text-muted"
            >
              {c}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-[var(--form-border-color)] pt-3">
          <button
            onClick={onLike}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] transition-colors ${
              liked
                ? "bg-brand-red/10 text-brand-red"
                : "bg-bg-panel text-text-secondary hover:text-brand-red"
            }`}
          >
            <Heart className={`h-3 w-3 ${liked ? "fill-current" : ""}`} />
            Like
          </button>
          <button
            onClick={onComment}
            className="flex items-center gap-1 rounded-full bg-bg-panel px-2.5 py-1 text-[10px] text-text-secondary transition-colors hover:text-text-primary"
          >
            <MessageCircle className="h-3 w-3" />
            Comment
          </button>
          <button className="flex items-center gap-1 rounded-full bg-bg-panel px-2.5 py-1 text-[10px] text-text-secondary transition-colors hover:text-text-primary">
            <Bookmark className="h-3 w-3" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-text-secondary">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-sm text-text-primary"
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
