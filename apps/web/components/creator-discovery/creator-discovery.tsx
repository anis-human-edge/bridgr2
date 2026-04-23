"use client";

import { useState, useCallback } from "react";
import {
  Search,
  Filter,
  MapPin,
  User,
  Loader2,
  Bot,
  Send,
  X,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

type Creator = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  categories: string[];
  subNiches: string[];
  contentApproaches: string[];
  contentFormat: string | null;
  creatorRole: string | null;
  location: string | null;
  availabilityHours: number | null;
  audienceProfile: Record<string, unknown>;
  visibilityLevel: string;
};

type AiMatch = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  categories: string[];
  contentFormat: string | null;
  creatorRole: string | null;
  location: string | null;
  rationale: string;
};

type Filters = {
  category: string;
  location: string;
  contentFormat: string;
  creatorRole: string;
};

const CATEGORIES = [
  "Skincare",
  "Haircare",
  "Wellness",
  "Supplements",
  "Fragrance",
  "Body care",
  "Oral care",
  "Sexual wellness",
];

const CONTENT_FORMATS = [
  { value: "short_video", label: "Short video" },
  { value: "long_video", label: "Long video" },
  { value: "static_post", label: "Static post" },
  { value: "blog", label: "Blog/article" },
  { value: "live", label: "Live stream" },
];

const CREATOR_ROLES = [
  { value: "ugc", label: "UGC" },
  { value: "influencer", label: "Influencer" },
  { value: "hybrid", label: "Hybrid" },
];

export function CreatorDiscovery() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>({
    category: "",
    location: "",
    contentFormat: "",
    creatorRole: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [aiMatches, setAiMatches] = useState<AiMatch[]>([]);
  const [aiMessage, setAiMessage] = useState("");

  const fetchCreators = useCallback(
    async (pageNum: number) => {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(pageNum));
      params.set("limit", "12");
      if (filters.category) params.set("category", filters.category);
      if (filters.location) params.set("location", filters.location);
      if (filters.contentFormat) params.set("content_format", filters.contentFormat);
      if (filters.creatorRole) params.set("creator_role", filters.creatorRole);

      try {
        const res = await fetch(`/api/creators/search?${params}`);
        if (res.ok) {
          const data = await res.json();
          setCreators(data.creators);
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

  function handleSearch() {
    fetchCreators(1);
  }

  async function handleAiSearch() {
    const q = chatQuery.trim();
    if (!q || chatLoading) return;

    setChatLoading(true);
    setAiMessage("");
    setAiMatches([]);

    try {
      const res = await fetch("/api/creators/ai-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiMatches(data.matches ?? []);
        if (data.message) setAiMessage(data.message);
        if (!data.matches?.length && !data.message) {
          setAiMessage("No matching creators found for that query. Try being more specific about categories, content style, or audience.");
        }
      }
    } catch {
      setAiMessage("Connection error. Please try again.");
    } finally {
      setChatLoading(false);
    }
  }

  const hasActiveFilters =
    filters.category || filters.location || filters.contentFormat || filters.creatorRole;

  function clearFilters() {
    setFilters({ category: "", location: "", contentFormat: "", creatorRole: "" });
  }

  function getFollowerRange(audienceProfile: Record<string, unknown>): string {
    const followers = audienceProfile?.followers;
    if (typeof followers !== "number") return "Not disclosed";
    if (followers < 1000) return "< 1K";
    if (followers < 5000) return "1K - 5K";
    if (followers < 10000) return "5K - 10K";
    if (followers < 50000) return "10K - 50K";
    if (followers < 100000) return "50K - 100K";
    return "100K+";
  }

  const totalPages = Math.ceil(total / 12);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-text-primary">
            Discover Creators
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Find the right creators for your products
          </p>
        </div>
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className="flex items-center gap-2 rounded-full bg-ai-purple px-4 py-2 text-sm font-medium text-text-primary transition-opacity hover:opacity-90"
        >
          <Bot className="h-4 w-4" />
          AI match
        </button>
      </div>

      <div className="mt-6 flex gap-6">
        {/* Main content */}
        <div className="min-w-0 flex-1">
          {/* Search bar and filter toggle */}
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 rounded-[var(--form-radius)] border px-4 py-2.5 text-sm transition-colors ${
                showFilters || hasActiveFilters
                  ? "border-brand-red/30 bg-brand-red/5 text-brand-red"
                  : "border-[var(--form-border-color)] bg-bg-card text-text-secondary hover:text-text-primary"
              }`}
            >
              <Filter className="h-4 w-4" />
              Filters
              {hasActiveFilters && (
                <span className="rounded-full bg-brand-red px-1.5 text-[10px] text-text-primary">
                  {[filters.category, filters.location, filters.contentFormat, filters.creatorRole].filter(Boolean).length}
                </span>
              )}
              <ChevronDown className={`h-3 w-3 transition-transform ${showFilters ? "rotate-180" : ""}`} />
            </button>

            <button
              onClick={handleSearch}
              disabled={loading}
              className="flex items-center gap-2 rounded-[var(--form-radius)] bg-brand-red px-5 py-2.5 text-sm font-medium text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search
            </button>
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="mt-4 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                    className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-sm text-text-primary"
                  >
                    <option value="">All categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                    Location
                  </label>
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                    placeholder="e.g. London"
                    className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                    Content format
                  </label>
                  <select
                    value={filters.contentFormat}
                    onChange={(e) => setFilters({ ...filters, contentFormat: e.target.value })}
                    className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-sm text-text-primary"
                  >
                    <option value="">All formats</option>
                    {CONTENT_FORMATS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                    Creator type
                  </label>
                  <select
                    value={filters.creatorRole}
                    onChange={(e) => setFilters({ ...filters, creatorRole: e.target.value })}
                    className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-sm text-text-primary"
                  >
                    <option value="">All types</option>
                    {CREATOR_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-3 text-xs text-text-secondary transition-colors hover:text-text-primary"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Results */}
          {!searched && !loading ? (
            <div className="mt-12 text-center">
              <Search className="mx-auto h-10 w-10 text-text-muted" />
              <p className="mt-4 text-sm font-medium text-text-primary">
                Search for creators
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Use filters or the AI match tool to find creators for your products
              </p>
            </div>
          ) : loading ? (
            <div className="mt-12 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-text-muted" />
            </div>
          ) : creators.length === 0 ? (
            <div className="mt-12 text-center">
              <User className="mx-auto h-10 w-10 text-text-muted" />
              <p className="mt-4 text-sm font-medium text-text-primary">
                No creators found
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Try adjusting your filters or use the AI match tool for natural language search
              </p>
            </div>
          ) : (
            <>
              <p className="mt-6 text-xs text-text-secondary">
                {total} creator{total !== 1 ? "s" : ""} found
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {creators.map((c) => (
                  <CreatorCard
                    key={c.id}
                    creator={c}
                    followerRange={getFollowerRange(c.audienceProfile)}
                  />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    onClick={() => fetchCreators(page - 1)}
                    disabled={page <= 1 || loading}
                    className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-bg-card disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <span className="font-mono text-xs text-text-secondary">
                    {page} / {totalPages}
                  </span>
                  <button
                    onClick={() => fetchCreators(page + 1)}
                    disabled={page >= totalPages || loading}
                    className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-bg-card disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* AI chatbot sidebar */}
        {chatOpen && (
          <div className="hidden w-[340px] shrink-0 lg:block">
            <div className="sticky top-6 rounded-[var(--form-radius)] border border-ai-purple/30 bg-bg-card">
              <div className="flex items-center justify-between border-b border-[var(--form-border-color)] bg-ai-purple/5 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-ai-purple" />
                  <span className="text-sm font-medium text-text-primary">
                    ✦ AI Creator Match
                  </span>
                </div>
                <button
                  onClick={() => setChatOpen(false)}
                  className="text-text-muted hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4">
                <p className="text-xs text-text-secondary">
                  Describe the type of creator you are looking for in natural language.
                </p>

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={chatQuery}
                    onChange={(e) => setChatQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAiSearch();
                    }}
                    placeholder="e.g. UK creators with sensitive skin audience..."
                    disabled={chatLoading}
                    className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-ai-purple focus:outline-none disabled:opacity-50"
                  />
                  <button
                    onClick={handleAiSearch}
                    disabled={chatLoading || !chatQuery.trim()}
                    className="rounded-[var(--form-radius)] bg-ai-purple px-3 py-2 text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {chatLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {aiMessage && (
                  <p className="mt-3 text-xs text-text-secondary">{aiMessage}</p>
                )}

                {aiMatches.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {aiMatches.map((m) => (
                      <AiMatchCard key={m.id} match={m} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CreatorCard({
  creator,
  followerRange,
}: {
  creator: Creator;
  followerRange: string;
}) {
  const roleLabel =
    creator.creatorRole === "ugc"
      ? "UGC"
      : creator.creatorRole === "influencer"
        ? "Influencer"
        : creator.creatorRole === "hybrid"
          ? "Hybrid"
          : null;

  return (
    <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-bg-panel">
          {creator.avatarUrl ? (
            <Image
              src={creator.avatarUrl}
              alt=""
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <User className="h-5 w-5 text-text-muted" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-sm font-semibold text-text-primary">
            {creator.displayName}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            {roleLabel && (
              <span className="rounded-full bg-creator-green/10 px-2 py-0.5 text-[10px] font-medium text-creator-green">
                {roleLabel}
              </span>
            )}
            {creator.location && (
              <span className="flex items-center gap-0.5 text-[10px] text-text-secondary">
                <MapPin className="h-2.5 w-2.5" />
                {creator.location}
              </span>
            )}
          </div>
        </div>
      </div>

      {creator.bio && (
        <p className="mt-3 line-clamp-2 text-xs text-text-secondary">
          {creator.bio}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {creator.categories.map((cat) => (
          <span
            key={cat}
            className="rounded-full bg-bg-panel px-2 py-0.5 text-[10px] text-text-secondary"
          >
            {cat}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[var(--form-border-color)] pt-3">
        <span className="font-mono text-[10px] text-text-muted">
          {followerRange} followers
        </span>
        <Link
          href={`/creator/${creator.id}`}
          className="flex items-center gap-1 text-xs font-medium text-brand-red transition-opacity hover:opacity-80"
        >
          View profile <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

function AiMatchCard({ match }: { match: AiMatch }) {
  return (
    <div className="rounded-lg border border-ai-purple/20 bg-ai-purple/5 p-3">
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-bg-panel">
          {match.avatarUrl ? (
            <Image
              src={match.avatarUrl}
              alt=""
              width={28}
              height={28}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <User className="h-3.5 w-3.5 text-text-muted" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-text-primary">
            {match.displayName}
          </p>
          <p className="text-[10px] text-text-secondary">
            {match.categories.join(", ")}
          </p>
        </div>
      </div>
      <p className="mt-2 text-xs text-text-secondary">
        <span className="text-ai-purple">✦</span> {match.rationale}
      </p>
      <Link
        href={`/creator/${match.id}`}
        className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-ai-purple transition-opacity hover:opacity-80"
      >
        View profile <ArrowRight className="h-2.5 w-2.5" />
      </Link>
    </div>
  );
}
