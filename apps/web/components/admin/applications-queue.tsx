"use client";

import { useState } from "react";

type BrandApp = {
  id: string;
  companyName: string;
  email: string;
  createdAt: string;
};

type CreatorApp = {
  id: string;
  displayName: string;
  email: string;
  categories: string[];
  createdAt: string;
};

type ProductApp = {
  id: string;
  name: string;
  category: string;
  brandName: string;
  createdAt: string;
};

type Props = {
  brands: BrandApp[];
  creators: CreatorApp[];
  products: ProductApp[];
};

const REJECTION_CODES = [
  "incomplete_profile",
  "off_category",
  "compliance_missing",
  "low_quality",
  "other",
];

export function ApplicationsQueue({ brands, creators, products }: Props) {
  const [activeTab, setActiveTab] = useState<"brands" | "creators" | "products">(
    "brands"
  );
  const [rejectForm, setRejectForm] = useState<{
    type: string;
    id: string;
    name: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectCode, setRejectCode] = useState("");
  const [processing, setProcessing] = useState<string | null>(null);

  async function handleAction(
    targetType: string,
    targetId: string,
    action: "approve" | "reject",
    reason?: string,
    reasonCode?: string
  ) {
    setProcessing(targetId);
    await fetch("/api/admin/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType, targetId, action, reason, reasonCode }),
    });
    window.location.reload();
  }

  const TABS = [
    { key: "brands" as const, label: `Brands (${brands.length})` },
    { key: "creators" as const, label: `Creators (${creators.length})` },
    { key: "products" as const, label: `Products (${products.length})` },
  ];

  return (
    <>
      <div className="mb-6 flex gap-2 border-b border-[var(--form-border-color)]">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "border-b-2 border-manager-amber text-manager-amber"
                : "text-text-muted hover:text-text-secondary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {activeTab === "brands" &&
          brands.map((b) => (
            <ApplicationCard
              key={b.id}
              title={b.companyName}
              subtitle={b.email}
              date={b.createdAt}
              processing={processing === b.id}
              onApprove={() => handleAction("brand", b.id, "approve")}
              onReject={() =>
                setRejectForm({ type: "brand", id: b.id, name: b.companyName })
              }
            />
          ))}

        {activeTab === "creators" &&
          creators.map((c) => (
            <ApplicationCard
              key={c.id}
              title={c.displayName}
              subtitle={`${c.email} | ${c.categories.join(", ")}`}
              date={c.createdAt}
              processing={processing === c.id}
              onApprove={() => handleAction("creator", c.id, "approve")}
              onReject={() =>
                setRejectForm({
                  type: "creator",
                  id: c.id,
                  name: c.displayName,
                })
              }
            />
          ))}

        {activeTab === "products" &&
          products.map((p) => (
            <ApplicationCard
              key={p.id}
              title={p.name}
              subtitle={`${p.brandName} | ${p.category}`}
              date={p.createdAt}
              processing={processing === p.id}
              onApprove={() => handleAction("product", p.id, "approve")}
              onReject={() =>
                setRejectForm({ type: "product", id: p.id, name: p.name })
              }
            />
          ))}

        {activeTab === "brands" && brands.length === 0 && (
          <EmptyQueue label="brand applications" />
        )}
        {activeTab === "creators" && creators.length === 0 && (
          <EmptyQueue label="creator applications" />
        )}
        {activeTab === "products" && products.length === 0 && (
          <EmptyQueue label="products" />
        )}
      </div>

      {rejectForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-6">
            <h3 className="text-lg font-bold text-manager-amber">
              Reject {rejectForm.name}
            </h3>
            <div className="mt-4 space-y-3">
              <select
                value={rejectCode}
                onChange={(e) => setRejectCode(e.target.value)}
                className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
              >
                <option value="">Select reason code</option>
                {REJECTION_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
              <textarea
                placeholder="Reason (required)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-text-primary"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setRejectForm(null);
                    setRejectReason("");
                    setRejectCode("");
                  }}
                  className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-4 py-2 text-sm text-text-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!rejectReason || !rejectCode) return;
                    handleAction(
                      rejectForm.type,
                      rejectForm.id,
                      "reject",
                      rejectReason,
                      rejectCode
                    );
                  }}
                  disabled={!rejectReason || !rejectCode}
                  className="flex-1 rounded-[var(--form-radius)] bg-brand-red px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ApplicationCard({
  title,
  subtitle,
  date,
  processing,
  onApprove,
  onReject,
}: {
  title: string;
  subtitle: string;
  date: string;
  processing: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-4">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-text-primary">{title}</p>
        <p className="text-sm text-text-secondary">{subtitle}</p>
        <p className="font-mono text-xs text-text-muted">
          {new Date(date).toLocaleDateString("en-GB")}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onApprove}
          disabled={processing}
          className="rounded-[var(--form-radius)] bg-creator-green px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Approve
        </button>
        <button
          onClick={onReject}
          disabled={processing}
          className="rounded-[var(--form-radius)] border border-brand-red px-4 py-2 text-sm text-brand-red transition-colors hover:bg-brand-red/10 disabled:opacity-50"
        >
          Reject
        </button>
      </div>
    </div>
  );
}

function EmptyQueue({ label }: { label: string }) {
  return (
    <div className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8 text-center">
      <p className="text-text-muted">No pending {label}</p>
    </div>
  );
}
