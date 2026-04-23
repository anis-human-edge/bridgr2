"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  MessageCircle,
  ShoppingBag,
  Megaphone,
  ArrowRight,
  Package,
  Calendar,
  Users,
  FileText,
  ExternalLink,
  Pencil,
} from "lucide-react";

type ReactionCounts = {
  likes: number;
  comments: number;
  buyIntents: number;
  promoteIntents: number;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  status: string;
  hero_images: string[];
  category: string;
  retail_price_pence: number;
  created_at: string;
  updated_at: string;
  reactionCounts: ReactionCounts;
};

type FeedItem = {
  id: string;
  type: string;
  commentText: string | null;
  createdAt: string;
  productName: string;
  productId: string;
  creatorName: string | null;
  creatorCategories: string[];
  creatorId: string | null;
};

type Cycle = {
  id: string;
  name: string;
  stage: string;
  event_date: string;
  submission_opens_at: string;
  cycle_closes_at: string;
  feedback_closes_at: string;
} | null;

export function BrandDashboard({
  brandName,
  products,
  feed,
  cycle,
}: {
  brandName: string;
  products: Product[];
  feed: FeedItem[];
  cycle: Cycle;
}) {
  const totals = products.reduce(
    (acc, p) => ({
      likes: acc.likes + p.reactionCounts.likes,
      comments: acc.comments + p.reactionCounts.comments,
      buyIntents: acc.buyIntents + p.reactionCounts.buyIntents,
      promoteIntents: acc.promoteIntents + p.reactionCounts.promoteIntents,
    }),
    { likes: 0, comments: 0, buyIntents: 0, promoteIntents: 0 }
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-serif text-3xl font-bold text-text-primary">
        {brandName}
      </h1>

      {/* Cycle status banner */}
      <CycleBanner cycle={cycle} />

      {/* Signals overview */}
      <section className="mt-8">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-secondary">
          Signals this cycle
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <SignalTile
            icon={<Heart className="h-5 w-5" />}
            label="Likes"
            count={totals.likes}
          />
          <SignalTile
            icon={<MessageCircle className="h-5 w-5" />}
            label="Comments"
            count={totals.comments}
          />
          <SignalTile
            icon={<ShoppingBag className="h-5 w-5" />}
            label="Buy intents"
            count={totals.buyIntents}
          />
          <SignalTile
            icon={<Megaphone className="h-5 w-5" />}
            label="Promote interest"
            count={totals.promoteIntents}
          />
        </div>
      </section>

      {/* Products */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
            Your products
          </h2>
          <Link
            href="/planner"
            className="text-sm font-medium text-brand-red transition-opacity hover:opacity-80"
          >
            + Add product
          </Link>
        </div>

        {products.length === 0 ? (
          <EmptyProducts />
        ) : (
          <div className="space-y-3">
            {products.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Creator interest feed */}
      <section className="mt-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-secondary">
          Creator interest feed
        </h2>

        {feed.length === 0 ? (
          <EmptyFeed />
        ) : (
          <div className="space-y-3">
            {feed.map((item) => (
              <FeedCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* AI audit summary */}
      <section className="mt-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-secondary">
          AI audit reports
        </h2>
        <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6">
          <p className="text-sm text-text-secondary">
            AI audits will run automatically when the next cycle enters the audit stage. Reports will appear here for each of your products.
          </p>
        </div>
      </section>

      {/* Shortcuts row */}
      <section className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ShortcutCard
          icon={<Users className="h-5 w-5" />}
          label="Browse creators"
          href="/brand/creators"
        />
        <ShortcutCard
          icon={<Calendar className="h-5 w-5" />}
          label="Apply for event slot"
          href="/brand/event"
        />
        <ShortcutCard
          icon={<FileText className="h-5 w-5" />}
          label="Export intelligence PDF"
          href="/brand/reports"
        />
      </section>
    </main>
  );
}

function CycleBanner({ cycle }: { cycle: Cycle }) {
  if (!cycle) {
    return (
      <div className="mt-6 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
        <p className="text-sm text-text-secondary">
          No active cycle. Check back when the next cycle opens for submissions.
        </p>
      </div>
    );
  }

  const now = new Date();
  const closeDate = new Date(cycle.cycle_closes_at);
  const daysRemaining = Math.max(
    0,
    Math.ceil((closeDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );

  const stageLabels: Record<string, string> = {
    submission: "Submissions open",
    audit: "AI audits running",
    feedback: "Creator feedback period",
    decision: "Decisions in progress",
    top10: "Top 10 announced",
    event: "Event night",
    results: "Results published",
    archived: "Cycle archived",
  };

  return (
    <div className="mt-6 flex items-center justify-between rounded-[var(--form-radius)] border border-brand-red/30 bg-brand-red/5 p-4">
      <div>
        <p className="text-sm font-medium text-text-primary">{cycle.name}</p>
        <p className="mt-0.5 text-xs text-text-secondary">
          {stageLabels[cycle.stage] ?? cycle.stage} · {daysRemaining} day
          {daysRemaining !== 1 ? "s" : ""} remaining
        </p>
      </div>
      <span className="rounded-full bg-brand-red/10 px-3 py-1 text-xs font-medium text-brand-red">
        {cycle.stage}
      </span>
    </div>
  );
}

function SignalTile({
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
      <div className="flex items-center gap-2 text-text-secondary">{icon}</div>
      <p className="mt-3 font-mono text-2xl font-bold text-text-primary">
        {count}
      </p>
      <p className="mt-1 text-xs text-text-secondary">{label}</p>
    </div>
  );
}

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-bg-panel text-text-secondary" },
  pending: {
    label: "Pending review",
    className: "bg-manager-amber/10 text-manager-amber",
  },
  approved: {
    label: "Live",
    className: "bg-creator-green/10 text-creator-green",
  },
  paused: { label: "Paused", className: "bg-bg-panel text-text-secondary" },
  removed: { label: "Removed", className: "bg-brand-red/10 text-brand-red" },
};

function ProductRow({ product }: { product: Product }) {
  const style = STATUS_STYLES[product.status] ?? STATUS_STYLES.draft;
  const price = (product.retail_price_pence / 100).toFixed(2);
  const { likes, comments, buyIntents, promoteIntents } =
    product.reactionCounts;

  return (
    <div className="flex items-center gap-4 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-bg-panel">
        {product.hero_images[0] ? (
          <Image
            src={product.hero_images[0]}
            alt=""
            width={48}
            height={48}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Package className="h-5 w-5 text-text-muted" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-serif text-sm font-semibold text-text-primary">
            {product.name}
          </p>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${style.className}`}
          >
            {style.label}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-text-secondary">
          {product.category} · {"£"}{price}
        </p>
      </div>

      <div className="hidden items-center gap-4 text-xs text-text-secondary md:flex">
        <span className="flex items-center gap-1">
          <Heart className="h-3 w-3" /> {likes}
        </span>
        <span className="flex items-center gap-1">
          <MessageCircle className="h-3 w-3" /> {comments}
        </span>
        <span className="flex items-center gap-1">
          <ShoppingBag className="h-3 w-3" /> {buyIntents}
        </span>
        <span className="flex items-center gap-1">
          <Megaphone className="h-3 w-3" /> {promoteIntents}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={`/brand/product/${product.id}/edit`}
          className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] p-2 text-text-secondary transition-colors hover:bg-bg-panel hover:text-text-primary"
          title="Edit"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Link>
        {product.status === "approved" && (
          <Link
            href={`/product/${product.slug}`}
            className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] p-2 text-text-secondary transition-colors hover:bg-bg-panel hover:text-text-primary"
            title="View live"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

const REACTION_LABELS: Record<string, { verb: string; icon: React.ReactNode }> =
  {
    like: { verb: "liked", icon: <Heart className="h-3.5 w-3.5 text-brand-red" /> },
    comment: {
      verb: "commented on",
      icon: <MessageCircle className="h-3.5 w-3.5 text-text-secondary" />,
    },
    buy_intent: {
      verb: "expressed buy intent for",
      icon: <ShoppingBag className="h-3.5 w-3.5 text-creator-green" />,
    },
    promote_intent: {
      verb: "wants to promote",
      icon: <Megaphone className="h-3.5 w-3.5 text-ai-purple" />,
    },
  };

function FeedCard({ item }: { item: FeedItem }) {
  const label = REACTION_LABELS[item.type] ?? REACTION_LABELS.like;
  const timeAgo = formatTimeAgo(item.createdAt);

  return (
    <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">{label.icon}</div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-text-primary">
            <span className="font-medium">
              {item.creatorName ?? (
                <span className="text-text-secondary">
                  {item.creatorCategories.length > 0
                    ? item.creatorCategories[0] + " creator"
                    : "A creator"}
                </span>
              )}
            </span>{" "}
            {label.verb}{" "}
            <span className="font-medium">{item.productName}</span>
          </p>

          {item.commentText && (
            <p className="mt-1.5 rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
              {item.commentText}
            </p>
          )}

          <div className="mt-2 flex items-center gap-3">
            <span className="font-mono text-[10px] text-text-muted">
              {timeAgo}
            </span>
            {item.creatorId && (
              <Link
                href={`/creator/${item.creatorId}`}
                className="flex items-center gap-1 text-[10px] font-medium text-brand-red transition-opacity hover:opacity-80"
              >
                View creator <ArrowRight className="h-2.5 w-2.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ShortcutCard({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4 text-text-secondary transition-colors hover:border-brand-red/30 hover:text-text-primary"
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
      <ArrowRight className="ml-auto h-4 w-4" />
    </Link>
  );
}

function EmptyProducts() {
  return (
    <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8 text-center">
      <Package className="mx-auto h-10 w-10 text-text-muted" />
      <p className="mt-4 text-sm font-medium text-text-primary">
        No products yet
      </p>
      <p className="mt-1 text-xs text-text-secondary">
        Publish your first product to start receiving creator signals.
      </p>
      <Link
        href="/planner"
        className="mt-4 inline-block rounded-[var(--form-radius)] bg-brand-red px-4 py-2 text-sm font-medium text-text-primary transition-opacity hover:opacity-90"
      >
        Start with the planner
      </Link>
    </div>
  );
}

function EmptyFeed() {
  return (
    <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8">
      <p className="text-sm font-medium text-text-primary">
        No creator engagement yet
      </p>
      <p className="mt-2 text-xs text-text-secondary">
        Creator feedback appears as soon as the pool opens to your category. Here are 3 ways to make your listing stand out:
      </p>
      <ul className="mt-3 space-y-2 text-xs text-text-secondary">
        <li className="flex items-start gap-2">
          <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-brand-red" />
          Upload high-quality hero images that show the product in use
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-brand-red" />
          Write clear, specific selling points (not generic claims)
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-brand-red" />
          Set a competitive commission rate to attract top creators
        </li>
      </ul>
    </div>
  );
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
