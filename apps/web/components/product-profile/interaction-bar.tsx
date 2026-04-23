"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  ShoppingBag,
  Megaphone,
  Mail,
  X,
  Send,
  Lock,
} from "lucide-react";
import type { UserRole } from "@bridgr/types";

interface InteractionBarProps {
  productId: string;
  buyLink: string | null;
  userRole: UserRole | null;
  isAuthenticated: boolean;
  isOwner: boolean;
  userId: string | null;
  initialCounts: {
    likes: number;
    comments: number;
    buyIntents: number;
    promoteIntents: number;
  };
  initialUserHasLiked: boolean;
}

interface Comment {
  id: string;
  comment_text: string | null;
  created_at: string;
  creator_id: string;
}

export function InteractionBar({
  productId,
  buyLink,
  userRole,
  isAuthenticated,
  isOwner,
  userId,
  initialCounts,
  initialUserHasLiked,
}: InteractionBarProps) {
  const [counts, setCounts] = useState(initialCounts);
  const [hasLiked, setHasLiked] = useState(initialUserHasLiked);
  const [hasBought, setHasBought] = useState(false);
  const [commentPanelOpen, setCommentPanelOpen] = useState(false);
  const [promotePanelOpen, setPromotePanelOpen] = useState(false);
  const [dmTooltip, setDmTooltip] = useState(false);
  const [likeAnimating, setLikeAnimating] = useState(false);

  const handleLike = useCallback(async () => {
    if (!isAuthenticated) return;
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 400);

    const newLiked = !hasLiked;
    setHasLiked(newLiked);
    setCounts((prev) => ({
      ...prev,
      likes: prev.likes + (newLiked ? 1 : -1),
    }));

    try {
      await fetch(`/api/products/${productId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      // Revert on error
      setHasLiked(!newLiked);
      setCounts((prev) => ({
        ...prev,
        likes: prev.likes + (newLiked ? -1 : 1),
      }));
    }
  }, [hasLiked, isAuthenticated, productId]);

  const handleBuyIntent = useCallback(async () => {
    if (!isAuthenticated || hasBought) return;
    setHasBought(true);
    setCounts((prev) => ({
      ...prev,
      buyIntents: prev.buyIntents + 1,
    }));

    try {
      await fetch(`/api/products/${productId}/buy-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      // Ignore, signal still sent optimistically
    }

    // Redirect after 800ms delay
    if (buyLink) {
      setTimeout(() => {
        window.open(buyLink, "_blank", "noopener,noreferrer");
      }, 800);
    }
  }, [isAuthenticated, hasBought, productId, buyLink]);

  // Promote count is only visible to brand owners or managers
  const showPromoteCount = isOwner || userRole === "brand" || userRole === "manager";

  return (
    <>
      {/* Fixed vertical bar */}
      <div className="fixed right-4 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-3">
        {/* Like */}
        <InteractionButton
          icon={
            <Heart
              className={`h-5 w-5 transition-colors ${
                hasLiked ? "fill-brand-red text-brand-red" : "text-text-secondary"
              }`}
            />
          }
          count={counts.likes}
          label="Like"
          onClick={handleLike}
          animating={likeAnimating}
          disabled={!isAuthenticated}
        />

        {/* Comment */}
        <InteractionButton
          icon={
            <MessageCircle className="h-5 w-5 text-text-secondary" />
          }
          count={counts.comments}
          label="Comment"
          onClick={() => setCommentPanelOpen(true)}
          disabled={!isAuthenticated}
        />

        {/* Buy intent */}
        <InteractionButton
          icon={
            <ShoppingBag
              className={`h-5 w-5 transition-colors ${
                hasBought ? "text-success-green" : "text-text-secondary"
              }`}
            />
          }
          count={counts.buyIntents}
          label="Buy"
          onClick={handleBuyIntent}
          disabled={!isAuthenticated || hasBought}
        />

        {/* Promote intent */}
        <InteractionButton
          icon={
            <Megaphone className="h-5 w-5 text-text-secondary" />
          }
          count={showPromoteCount ? counts.promoteIntents : undefined}
          label="Promote"
          onClick={() => setPromotePanelOpen(true)}
          disabled={!isAuthenticated}
        />

        {/* Private DM */}
        <div className="relative">
          <InteractionButton
            icon={<Mail className="h-5 w-5 text-text-secondary" />}
            label="DM"
            onClick={() => setDmTooltip(true)}
            disabled={!isAuthenticated}
          />
          <AnimatePresence>
            {dmTooltip && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute right-16 top-0 z-50 w-48 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-3 shadow-lg"
              >
                <button
                  onClick={() => setDmTooltip(false)}
                  className="absolute top-1 right-1 p-1 text-text-muted hover:text-text-primary"
                  aria-label="Close"
                >
                  <X className="h-3 w-3" />
                </button>
                <div className="flex items-center gap-2 text-amber-gold">
                  <Lock className="h-4 w-4" />
                  <span className="text-xs font-semibold">Pro feature</span>
                </div>
                <p className="mt-1.5 text-xs text-text-muted">
                  Upgrade to Pro to send private messages to this brand.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Comment slide panel */}
      <AnimatePresence>
        {commentPanelOpen && (
          <CommentPanel
            productId={productId}
            userId={userId}
            onClose={() => setCommentPanelOpen(false)}
            onCommentAdded={() =>
              setCounts((prev) => ({
                ...prev,
                comments: prev.comments + 1,
              }))
            }
          />
        )}
      </AnimatePresence>

      {/* Promote intent panel */}
      <AnimatePresence>
        {promotePanelOpen && (
          <PromotePanel
            productId={productId}
            onClose={() => setPromotePanelOpen(false)}
            onSubmitted={() =>
              setCounts((prev) => ({
                ...prev,
                promoteIntents: prev.promoteIntents + 1,
              }))
            }
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Interaction Button ─── */

function InteractionButton({
  icon,
  count,
  label,
  onClick,
  animating,
  disabled,
}: {
  icon: React.ReactNode;
  count?: number;
  label: string;
  onClick: () => void;
  animating?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-1 disabled:opacity-40"
      title={disabled ? "Sign in to interact" : label}
    >
      <motion.div
        className="flex h-11 w-11 items-center justify-center rounded-full bg-bg-card/80 backdrop-blur-sm transition-colors hover:bg-bg-card-hover"
        animate={animating ? { scale: [1, 1.3, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        {icon}
      </motion.div>
      {count !== undefined && (
        <span className="font-mono text-[10px] text-text-muted">{count}</span>
      )}
      <span className="text-[9px] text-text-muted">{label}</span>
    </button>
  );
}

/* ─── Comment Panel ─── */

function CommentPanel({
  productId,
  userId,
  onClose,
  onCommentAdded,
}: {
  productId: string;
  userId: string | null;
  onClose: () => void;
  onCommentAdded: () => void;
}) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadComments() {
      try {
        const res = await fetch(`/api/products/${productId}/comments`);
        if (res.ok) {
          const data = await res.json();
          setComments(data.comments ?? []);
        }
      } catch {
        // Ignore load errors
      } finally {
        setLoading(false);
      }
    }
    loadComments();
  }, [productId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [comments]);

  const handleSubmit = async () => {
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${productId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment_text: text.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((prev) => [...prev, data.comment]);
        setText("");
        onCommentAdded();
      }
    } catch {
      // Ignore submit errors
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-bg-base/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 z-50 flex h-full w-[340px] flex-col border-l border-[var(--form-border-color)] bg-bg-panel shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--form-border-color)] px-5 py-4">
          <h3 className="font-serif text-sm font-bold text-text-primary">
            Comments
          </h3>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-text-muted transition-colors hover:bg-bg-card hover:text-text-primary"
            aria-label="Close comments"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Comments list */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4">
          {loading && (
            <p className="text-center text-xs text-text-muted">
              Loading comments...
            </p>
          )}
          {!loading && comments.length === 0 && (
            <p className="text-center text-xs text-text-muted">
              No comments yet. Be the first to share your thoughts.
            </p>
          )}
          <div className="space-y-4">
            {comments.map((c) => (
              <div
                key={c.id}
                className="rounded-lg bg-bg-card p-3"
              >
                <p className="text-sm text-text-secondary">
                  {c.comment_text}
                </p>
                <p className="mt-1.5 font-mono text-[10px] text-text-muted">
                  {new Date(c.created_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Input area */}
        {userId && (
          <div className="border-t border-[var(--form-border-color)] px-5 py-4">
            <div className="flex gap-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share your thoughts..."
                rows={2}
                className="flex-1 resize-none rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
              />
              <button
                onClick={handleSubmit}
                disabled={!text.trim() || submitting}
                className="flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-[var(--form-radius)] bg-creator-green text-text-primary transition-opacity hover:opacity-90 disabled:opacity-40"
                aria-label="Send comment"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
}

/* ─── Promote Panel ─── */

function PromotePanel({
  productId,
  onClose,
  onSubmitted,
}: {
  productId: string;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const [handle, setHandle] = useState("");
  const [socialLink, setSocialLink] = useState("");
  const [niche, setNiche] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!handle.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${productId}/promote-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle: handle.trim(),
          social_link: socialLink.trim() || null,
          niche: niche.trim() || null,
        }),
      });
      if (res.ok) {
        setDone(true);
        onSubmitted();
        setTimeout(onClose, 1500);
      }
    } catch {
      // Ignore submit errors
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-bg-base/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 z-50 flex h-full w-[340px] flex-col border-l border-[var(--form-border-color)] bg-bg-panel shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--form-border-color)] px-5 py-4">
          <h3 className="font-serif text-sm font-bold text-text-primary">
            I want to promote this
          </h3>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-text-muted transition-colors hover:bg-bg-card hover:text-text-primary"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 px-5 py-6">
          {done ? (
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-creator-green/20">
                <Megaphone className="h-5 w-5 text-creator-green" />
              </div>
              <p className="text-sm font-medium text-text-primary">
                Signal sent
              </p>
              <p className="mt-1 text-xs text-text-muted">
                The brand has been notified of your interest.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-text-muted">
                Let this brand know you are interested in promoting their
                product. They will see your handle and niche.
              </p>
              <div>
                <label className="block text-sm font-medium text-text-secondary">
                  Your handle *
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="@yourhandle"
                  className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary">
                  Social link
                </label>
                <input
                  type="url"
                  value={socialLink}
                  onChange={(e) => setSocialLink(e.target.value)}
                  placeholder="https://tiktok.com/@you"
                  className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary">
                  Your niche
                </label>
                <input
                  type="text"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  placeholder="Skincare, wellness, etc."
                  className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
                />
              </div>
              <button
                onClick={handleSubmit}
                disabled={!handle.trim() || submitting}
                className="w-full rounded-[var(--form-radius)] bg-creator-green px-4 py-2.5 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {submitting ? "Sending..." : "Send promote signal"}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}
