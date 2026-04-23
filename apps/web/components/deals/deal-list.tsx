"use client";

import { useState } from "react";

type DealContentItem = {
  id: string;
  title: string | null;
  platform: string;
  url: string | null;
  status: string;
  brandRating: number | null;
  submittedAt: string | null;
};

type DealItem = {
  id: string;
  status: string;
  commissionRatePct: number;
  createdAt: string;
  agreedAt: string | null;
  productName: string;
  counterpartyName: string;
  content: DealContentItem[];
};

type Props = {
  deals: DealItem[];
  role: "brand" | "creator";
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-gold/20 text-amber-gold",
  active: "bg-creator-green/20 text-creator-green",
  completed: "bg-text-muted/20 text-text-muted",
  disputed: "bg-brand-red/20 text-brand-red",
  voided: "bg-text-muted/20 text-text-muted",
};

const CONTENT_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-gold/20 text-amber-gold",
  submitted: "bg-ai-purple/20 text-ai-purple",
  approved: "bg-creator-green/20 text-creator-green",
  rejected: "bg-brand-red/20 text-brand-red",
};

export function DealList({ deals, role }: Props) {
  const [expandedDeal, setExpandedDeal] = useState<string | null>(null);
  const [confirmingDeal, setConfirmingDeal] = useState<string | null>(null);
  const [disputeForm, setDisputeForm] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeDescription, setDisputeDescription] = useState("");
  const [contentForm, setContentForm] = useState<string | null>(null);
  const [contentTitle, setContentTitle] = useState("");
  const [contentPlatform, setContentPlatform] = useState("tiktok");
  const [contentUrl, setContentUrl] = useState("");
  const [ratingForm, setRatingForm] = useState<{
    dealId: string;
    contentId: string;
  } | null>(null);
  const [rating, setRating] = useState(5);
  const [ratingNotes, setRatingNotes] = useState("");

  async function confirmDeal(dealId: string) {
    setConfirmingDeal(dealId);
    try {
      await fetch(`/api/deals/${dealId}/confirm`, { method: "POST" });
      window.location.reload();
    } catch {
      setConfirmingDeal(null);
    }
  }

  async function submitContent(dealId: string) {
    if (!contentTitle || !contentUrl) return;
    try {
      await fetch(`/api/deals/${dealId}/content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: contentTitle,
          platform: contentPlatform,
          url: contentUrl,
        }),
      });
      setContentForm(null);
      window.location.reload();
    } catch {
      // Handled by reload
    }
  }

  async function rateContent() {
    if (!ratingForm) return;
    try {
      await fetch(
        `/api/deals/${ratingForm.dealId}/content/${ratingForm.contentId}/rate`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating, notes: ratingNotes || undefined }),
        }
      );
      setRatingForm(null);
      window.location.reload();
    } catch {
      // Handled by reload
    }
  }

  async function submitDispute(dealId: string) {
    if (!disputeReason || disputeDescription.length < 20) return;
    try {
      await fetch(`/api/deals/${dealId}/dispute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reasonCode: disputeReason,
          description: disputeDescription,
        }),
      });
      setDisputeForm(null);
      window.location.reload();
    } catch {
      // Handled by reload
    }
  }

  if (deals.length === 0) {
    return (
      <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8 text-center">
        <p className="text-text-secondary">
          {role === "brand"
            ? "No deals yet. Start a deal at the next event night or match with a creator."
            : "No deals yet. Engage with products in the pool and attend event nights to get matched."}
        </p>
      </div>
    );
  }

  const accentColor = role === "brand" ? "brand-red" : "creator-green";

  return (
    <div className="space-y-3">
      {deals.map((deal) => (
        <div
          key={deal.id}
          className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card"
        >
          <button
            onClick={() =>
              setExpandedDeal(expandedDeal === deal.id ? null : deal.id)
            }
            className="flex w-full items-center justify-between p-4 text-left"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-text-primary">
                {deal.productName}
              </p>
              <p className="text-sm text-text-secondary">
                {deal.counterpartyName} &middot; {deal.commissionRatePct}%
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[deal.status] ?? ""}`}
            >
              {deal.status}
            </span>
          </button>

          {expandedDeal === deal.id && (
            <div className="border-t border-[var(--form-border-color)] p-4">
              <div className="mb-4 text-sm text-text-muted">
                <p>Created: {new Date(deal.createdAt).toLocaleDateString("en-GB")}</p>
                {deal.agreedAt && (
                  <p>
                    Agreed: {new Date(deal.agreedAt).toLocaleDateString("en-GB")}
                  </p>
                )}
              </div>

              {deal.content.length > 0 && (
                <div className="mb-4">
                  <p className="mb-2 text-sm font-medium text-text-secondary">
                    Content deliverables
                  </p>
                  <div className="space-y-2">
                    {deal.content.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between rounded-[var(--form-radius)] bg-bg-panel p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-text-primary">
                            {c.title ?? "Untitled"} ({c.platform})
                          </p>
                          {c.url && (
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`text-xs text-${accentColor} hover:underline`}
                            >
                              View content
                            </a>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs ${CONTENT_STATUS_STYLES[c.status] ?? ""}`}
                          >
                            {c.status}
                          </span>
                          {role === "brand" &&
                            c.status === "submitted" &&
                            !c.brandRating && (
                              <button
                                onClick={() =>
                                  setRatingForm({
                                    dealId: deal.id,
                                    contentId: c.id,
                                  })
                                }
                                className="rounded-[var(--form-radius)] bg-brand-red px-2 py-1 text-xs text-white"
                              >
                                Rate
                              </button>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {deal.status === "pending" && (
                  <button
                    onClick={() => confirmDeal(deal.id)}
                    disabled={confirmingDeal === deal.id}
                    className={`rounded-[var(--form-radius)] bg-${accentColor} px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50`}
                  >
                    {confirmingDeal === deal.id ? "Confirming..." : "Confirm Deal"}
                  </button>
                )}

                {role === "creator" && deal.status === "active" && (
                  <button
                    onClick={() => {
                      setContentForm(deal.id);
                      setContentTitle("");
                      setContentPlatform("tiktok");
                      setContentUrl("");
                    }}
                    className="rounded-[var(--form-radius)] bg-creator-green px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  >
                    Submit Content
                  </button>
                )}

                {(deal.status === "active" || deal.status === "pending") && (
                  <button
                    onClick={() => {
                      setDisputeForm(deal.id);
                      setDisputeReason("");
                      setDisputeDescription("");
                    }}
                    className="rounded-[var(--form-radius)] border border-brand-red px-4 py-2 text-sm text-brand-red transition-colors hover:bg-brand-red/10"
                  >
                    Raise Dispute
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ))}

      {contentForm && (
        <Modal onClose={() => setContentForm(null)} title="Submit Content">
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Content title"
              value={contentTitle}
              onChange={(e) => setContentTitle(e.target.value)}
              className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
            />
            <select
              value={contentPlatform}
              onChange={(e) => setContentPlatform(e.target.value)}
              className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
            >
              <option value="tiktok">TikTok</option>
              <option value="reel">Instagram Reel</option>
              <option value="youtube">YouTube</option>
              <option value="blog">Blog</option>
              <option value="podcast">Podcast</option>
              <option value="other">Other</option>
            </select>
            <input
              type="url"
              placeholder="Content URL"
              value={contentUrl}
              onChange={(e) => setContentUrl(e.target.value)}
              className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
            />
            <button
              onClick={() => submitContent(contentForm)}
              disabled={!contentTitle || !contentUrl}
              className="w-full rounded-[var(--form-radius)] bg-creator-green px-4 py-2 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              Submit
            </button>
          </div>
        </Modal>
      )}

      {ratingForm && (
        <Modal onClose={() => setRatingForm(null)} title="Rate Content">
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm text-text-secondary">
                Rating: {rating}/5
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full accent-[var(--brand-red)]"
              />
            </div>
            <textarea
              placeholder="Notes (optional)"
              value={ratingNotes}
              onChange={(e) => setRatingNotes(e.target.value)}
              rows={3}
              className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
            />
            <button
              onClick={rateContent}
              className="w-full rounded-[var(--form-radius)] bg-brand-red px-4 py-2 font-medium text-white transition-opacity hover:opacity-90"
            >
              Submit Rating
            </button>
          </div>
        </Modal>
      )}

      {disputeForm && (
        <Modal onClose={() => setDisputeForm(null)} title="Raise Dispute">
          <div className="space-y-3">
            <select
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
            >
              <option value="">Select reason</option>
              <option value="content_quality">Content quality not as agreed</option>
              <option value="missed_deadline">Missed deadline</option>
              <option value="wrong_platform">Wrong platform</option>
              <option value="communication">Communication breakdown</option>
              <option value="other">Other</option>
            </select>
            <textarea
              placeholder="Describe the issue (min 20 characters)"
              value={disputeDescription}
              onChange={(e) => setDisputeDescription(e.target.value)}
              rows={4}
              className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
            />
            <button
              onClick={() => submitDispute(disputeForm)}
              disabled={!disputeReason || disputeDescription.length < 20}
              className="w-full rounded-[var(--form-radius)] bg-brand-red px-4 py-2 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              Submit Dispute
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({
  onClose,
  title,
  children,
}: {
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="mx-4 w-full max-w-md rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-text-primary">{title}</h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary"
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
