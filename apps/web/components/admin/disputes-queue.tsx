"use client";

import { useState } from "react";

type DisputeItem = {
  id: string;
  status: string;
  reasonCode: string;
  description: string;
  evidenceUrls: string[];
  createdAt: string;
  raisedByEmail: string;
  resolution: string | null;
  resolutionNotes: string | null;
  resolvedAt: string | null;
  dealId: string;
  productName: string;
  brandName: string;
  creatorName: string;
  commissionRate: number;
  dealStatus: string;
};

type Props = {
  disputes: DisputeItem[];
};

const RESOLUTIONS = [
  { value: "side_brand", label: "Side with brand" },
  { value: "side_creator", label: "Side with creator" },
  { value: "split", label: "Split" },
  { value: "adjust_commission", label: "Adjust commission" },
  { value: "void_deal", label: "Void deal" },
  { value: "confirm_terms", label: "Confirm original terms" },
  { value: "no_action", label: "No action" },
];

const STATUS_STYLES: Record<string, string> = {
  open: "bg-brand-red/20 text-brand-red",
  under_review: "bg-amber-gold/20 text-amber-gold",
  resolved: "bg-creator-green/20 text-creator-green",
  closed: "bg-text-muted/20 text-text-muted",
};

export function DisputesQueue({ disputes }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [resolveForm, setResolveForm] = useState<string | null>(null);
  const [resolution, setResolution] = useState("");
  const [notes, setNotes] = useState("");

  async function resolve(disputeId: string) {
    if (!resolution || notes.length < 10) return;
    await fetch(`/api/admin/disputes/${disputeId}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resolution, notes }),
    });
    window.location.reload();
  }

  const openDisputes = disputes.filter(
    (d) => d.status === "open" || d.status === "under_review"
  );
  const resolvedDisputes = disputes.filter(
    (d) => d.status === "resolved" || d.status === "closed"
  );

  return (
    <>
      <h2 className="mb-4 text-lg font-semibold text-text-primary">
        Open ({openDisputes.length})
      </h2>
      {openDisputes.length === 0 ? (
        <div className="mb-8 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-6 text-center text-text-muted">
          No open disputes. All clear.
        </div>
      ) : (
        <div className="mb-8 space-y-3">
          {openDisputes.map((d) => (
            <DisputeCard
              key={d.id}
              dispute={d}
              expanded={expanded === d.id}
              onToggle={() =>
                setExpanded(expanded === d.id ? null : d.id)
              }
              onResolve={() => {
                setResolveForm(d.id);
                setResolution("");
                setNotes("");
              }}
            />
          ))}
        </div>
      )}

      {resolvedDisputes.length > 0 && (
        <>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            Resolved ({resolvedDisputes.length})
          </h2>
          <div className="space-y-3">
            {resolvedDisputes.map((d) => (
              <DisputeCard
                key={d.id}
                dispute={d}
                expanded={expanded === d.id}
                onToggle={() =>
                  setExpanded(expanded === d.id ? null : d.id)
                }
              />
            ))}
          </div>
        </>
      )}

      {resolveForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-6">
            <h3 className="text-lg font-bold text-manager-amber">
              Resolve Dispute
            </h3>
            <div className="mt-4 space-y-3">
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
              >
                <option value="">Select resolution</option>
                {RESOLUTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <textarea
                placeholder="Resolution notes (min 10 chars)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setResolveForm(null)}
                  className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-4 py-2 text-sm text-text-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => resolve(resolveForm)}
                  disabled={!resolution || notes.length < 10}
                  className="flex-1 rounded-[var(--form-radius)] bg-manager-amber px-4 py-2 text-sm font-medium text-bg-base disabled:opacity-50"
                >
                  Resolve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function DisputeCard({
  dispute: d,
  expanded,
  onToggle,
  onResolve,
}: {
  dispute: DisputeItem;
  expanded: boolean;
  onToggle: () => void;
  onResolve?: () => void;
}) {
  return (
    <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between p-4 text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="font-medium text-text-primary">
            {d.productName}: {d.brandName} vs {d.creatorName}
          </p>
          <p className="text-sm text-text-secondary">
            {d.reasonCode.replace(/_/g, " ")} | raised by {d.raisedByEmail}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[d.status] ?? ""}`}
        >
          {d.status.replace(/_/g, " ")}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-[var(--form-border-color)] p-4">
          <p className="text-sm text-text-primary">{d.description}</p>

          {d.evidenceUrls.length > 0 && (
            <div className="mt-2">
              <p className="text-xs font-medium text-text-muted">Evidence:</p>
              <ul className="mt-1 space-y-1">
                {d.evidenceUrls.map((url, i) => (
                  <li key={i}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-manager-amber hover:underline"
                    >
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-3 font-mono text-xs text-text-muted">
            <p>Deal: {d.commissionRate}% commission | Status: {d.dealStatus}</p>
            <p>
              Filed: {new Date(d.createdAt).toLocaleString("en-GB")}
            </p>
          </div>

          {d.resolution && (
            <div className="mt-3 rounded-[var(--form-radius)] bg-creator-green/10 p-3">
              <p className="text-sm font-medium text-creator-green">
                Resolved: {d.resolution.replace(/_/g, " ")}
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                {d.resolutionNotes}
              </p>
            </div>
          )}

          {onResolve && (d.status === "open" || d.status === "under_review") && (
            <button
              onClick={onResolve}
              className="mt-3 rounded-[var(--form-radius)] bg-manager-amber px-4 py-2 text-sm font-medium text-bg-base transition-opacity hover:opacity-90"
            >
              Resolve
            </button>
          )}
        </div>
      )}
    </div>
  );
}
