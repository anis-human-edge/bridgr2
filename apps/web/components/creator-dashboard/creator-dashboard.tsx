"use client";

import Link from "next/link";
import {
  Award,
  TrendingUp,
  MessageCircle,
  Heart,
  Package,
  Calendar,
  ArrowRight,
  Briefcase,
  Search,
  Pencil,
  Star,
} from "lucide-react";

type Deal = {
  id: string;
  status: string;
  commissionPct: number;
  createdAt: string;
  productName: string;
  brandName: string;
};

type Activity = {
  id: string;
  type: string;
  commentText: string | null;
  createdAt: string;
  productName: string;
};

type Cycle = {
  id: string;
  name: string;
  stage: string;
  event_date: string;
  cycle_closes_at: string;
} | null;

const TIER_STYLES: Record<string, { color: string; bg: string; interpretation: string }> = {
  Recognised: {
    color: "text-creator-green",
    bg: "bg-creator-green/10 border-creator-green/30",
    interpretation: "You are in the top contributing creators this cycle. Brands actively seek your feedback.",
  },
  Active: {
    color: "text-amber-gold",
    bg: "bg-amber-gold/10 border-amber-gold/30",
    interpretation: "You are building momentum. A few more quality contributions will elevate your standing.",
  },
  New: {
    color: "text-text-secondary",
    bg: "bg-bg-card border-[var(--form-border-color)]",
    interpretation: "Welcome to Bridgr. Start engaging with products in the pool to build your standing.",
  },
};

export function CreatorDashboard({
  displayName,
  tier,
  stats,
  deals,
  activity,
  cycle,
  categories,
  approaches,
}: {
  displayName: string;
  tier: "Recognised" | "Active" | "New";
  stats: { comments: number; likes: number; productsEngaged: number };
  deals: Deal[];
  activity: Activity[];
  cycle: Cycle;
  categories: string[];
  approaches: string[];
}) {
  const tierStyle = TIER_STYLES[tier];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-serif text-3xl font-bold text-text-primary">
        {displayName}
      </h1>

      {/* Tier card */}
      <div className={`mt-6 rounded-[var(--form-radius)] border p-6 ${tierStyle.bg}`}>
        <div className="flex items-center gap-3">
          <Award className={`h-8 w-8 ${tierStyle.color}`} />
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-bold ${tierStyle.color}`}>
                {tier}
              </span>
              {tier !== "New" && (
                <TrendingUp className={`h-4 w-4 ${tierStyle.color}`} />
              )}
            </div>
            <p className="mt-0.5 text-sm text-text-secondary">
              {tierStyle.interpretation}
            </p>
          </div>
        </div>
      </div>

      {/* Cycle banner */}
      {cycle && (
        <div className="mt-4 rounded-[var(--form-radius)] border border-creator-green/20 bg-creator-green/5 p-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-creator-green" />
            <span className="text-sm font-medium text-text-primary">
              {cycle.name}
            </span>
            <span className="rounded-full bg-creator-green/10 px-2 py-0.5 text-[10px] font-medium text-creator-green">
              {cycle.stage}
            </span>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        <StatTile
          icon={<MessageCircle className="h-5 w-5" />}
          label="Reviews"
          count={stats.comments}
        />
        <StatTile
          icon={<Heart className="h-5 w-5" />}
          label="Likes given"
          count={stats.likes}
        />
        <StatTile
          icon={<Package className="h-5 w-5" />}
          label="Products engaged"
          count={stats.productsEngaged}
        />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-10 lg:col-span-2">
          {/* Active deals */}
          <section>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Active deals
            </h2>
            {deals.length === 0 ? (
              <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6 text-center">
                <Briefcase className="mx-auto h-8 w-8 text-text-muted" />
                <p className="mt-3 text-sm text-text-secondary">
                  No active deals yet. Engage with products in the pool and
                  brands will reach out when there is a match.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {deals.map((deal) => (
                  <DealRow key={deal.id} deal={deal} />
                ))}
              </div>
            )}
          </section>

          {/* Pool activity */}
          <section>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Your pool activity
            </h2>
            {activity.length === 0 ? (
              <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6 text-center">
                <Search className="mx-auto h-8 w-8 text-text-muted" />
                <p className="mt-3 text-sm text-text-secondary">
                  No activity yet. Browse the product pool to start building
                  your contribution record.
                </p>
                <Link
                  href="/creator/products"
                  className="mt-4 inline-block rounded-[var(--form-radius)] bg-creator-green px-4 py-2 text-sm font-medium text-text-primary transition-opacity hover:opacity-90"
                >
                  Browse products
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {activity.map((a) => (
                  <ActivityRow key={a.id} item={a} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* How to move up */}
          <div className="rounded-[var(--form-radius)] border border-ai-purple/30 bg-ai-purple/5 p-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ai-purple">
              <Star className="h-3.5 w-3.5" />
              ✦ How to move up
            </h3>
            <ul className="mt-3 space-y-2">
              {getTierRecommendations(tier, stats, categories, approaches).map(
                (rec, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-text-secondary"
                  >
                    <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-ai-purple" />
                    {rec}
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Quick links */}
          <div className="space-y-2">
            <QuickLink
              href="/creator/products"
              icon={<Package className="h-4 w-4" />}
              label="Product pool"
            />
            <QuickLink
              href="/creator/profile/edit"
              icon={<Pencil className="h-4 w-4" />}
              label="Edit profile"
            />
          </div>
        </div>
      </div>
    </main>
  );
}

function StatTile({
  icon,
  label,
  count,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
}) {
  return (
    <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
      <div className="text-text-secondary">{icon}</div>
      <p className="mt-3 font-mono text-2xl font-bold text-text-primary">
        {count}
      </p>
      <p className="mt-1 text-xs text-text-secondary">{label}</p>
    </div>
  );
}

const DEAL_STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-manager-amber/10 text-manager-amber",
  },
  active: {
    label: "Active",
    className: "bg-creator-green/10 text-creator-green",
  },
  completed: {
    label: "Completed",
    className: "bg-bg-panel text-text-secondary",
  },
};

function DealRow({ deal }: { deal: Deal }) {
  const style = DEAL_STATUS_STYLES[deal.status] ?? DEAL_STATUS_STYLES.pending;
  return (
    <div className="flex items-center gap-3 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
      <Briefcase className="h-5 w-5 shrink-0 text-text-muted" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text-primary">
          {deal.productName}
        </p>
        <p className="text-[10px] text-text-muted">
          {deal.brandName} · {deal.commissionPct}% commission
        </p>
      </div>
      <span
        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${style.className}`}
      >
        {style.label}
      </span>
    </div>
  );
}

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  like: <Heart className="h-3.5 w-3.5 text-brand-red" />,
  comment: <MessageCircle className="h-3.5 w-3.5 text-text-secondary" />,
  buy_intent: <Package className="h-3.5 w-3.5 text-creator-green" />,
  promote_intent: <Star className="h-3.5 w-3.5 text-ai-purple" />,
};

function ActivityRow({ item }: { item: Activity }) {
  const icon = ACTIVITY_ICONS[item.type] ?? ACTIVITY_ICONS.like;
  const verb =
    item.type === "like"
      ? "liked"
      : item.type === "comment"
        ? "commented on"
        : item.type === "buy_intent"
          ? "marked buy intent for"
          : "marked promote intent for";

  return (
    <div className="flex items-start gap-2 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-text-primary">
          You {verb} <span className="font-medium">{item.productName}</span>
        </p>
        {item.commentText && (
          <p className="mt-1 text-xs text-text-muted">{item.commentText}</p>
        )}
        <p className="mt-1 font-mono text-[10px] text-text-muted">
          {formatTimeAgo(item.createdAt)}
        </p>
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-3 text-text-secondary transition-colors hover:border-creator-green/30 hover:text-text-primary"
    >
      {icon}
      <span className="text-sm">{label}</span>
      <ArrowRight className="ml-auto h-4 w-4" />
    </Link>
  );
}

function getTierRecommendations(
  tier: string,
  stats: { comments: number; likes: number; productsEngaged: number },
  categories: string[],
  approaches: string[]
): string[] {
  if (tier === "New") {
    return [
      `Browse the product pool and engage with ${categories[0] ?? "skincare"} products to build your record`,
      "Write detailed, constructive reviews (not just likes) to stand out to brands",
      `Post ${approaches[0] ?? "review"} content regularly to build consistency`,
    ];
  }
  if (tier === "Active") {
    const needed = Math.max(0, 30 - (stats.comments * 3 + stats.likes + stats.productsEngaged * 2));
    return [
      `You need approximately ${Math.ceil(needed / 3)} more quality reviews to reach Recognised standing`,
      "Focus on detailed comments with constructive feedback, not just likes",
      "Engage with products across different brands to show versatility",
    ];
  }
  return [
    "Maintain your review quality to keep your Recognised standing",
    "Respond to brand collaboration requests promptly to build your reputation",
    "Consider expanding into adjacent categories to broaden your appeal",
  ];
}

function formatTimeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}
