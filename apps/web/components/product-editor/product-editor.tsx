"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAutoSave } from "@/lib/hooks/use-auto-save";
import {
  ChevronDown,
  ChevronRight,
  Check,
  Eye,
  Globe,
  UserCheck,
  Lock,
  ImagePlus,
} from "lucide-react";
import type { Tables } from "@bridgr/types";

type Product = Tables<"products">;

interface Brand {
  id: string;
  user_id: string;
  company_name: string;
  founder_name: string | null;
  founder_bio: string | null;
  category: string;
  website: string | null;
  location: string | null;
}

interface ProductEditorProps {
  product: Product;
  brand: Brand;
  brandId: string;
}

const SECTIONS = [
  { key: "story", title: "Brand story and product description" },
  { key: "selling", title: "Key selling points" },
  { key: "audience", title: "Target audience" },
  { key: "compliance", title: "Compliance and certifications" },
  { key: "wheretobuy", title: "Where to buy" },
  { key: "founder", title: "Founder profile" },
  { key: "visibility", title: "Visibility settings" },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

const VISIBILITY_OPTIONS = [
  { value: "public" as const, label: "Public", desc: "Anyone on Bridgr or the open web can view", icon: Globe, dot: "bg-success-green" },
  { value: "registered_creators" as const, label: "Registered creators only", desc: "Visible only to verified creators on platform", icon: UserCheck, dot: "bg-amber-gold" },
  { value: "invite_only" as const, label: "By invitation only", desc: "Only creators with a private link can view", icon: Lock, dot: "bg-brand-red" },
];

function isSectionFilled(key: SectionKey, data: Product, brand: Brand): boolean {
  switch (key) {
    case "story":
      return !!data.description;
    case "selling":
      return (data.selling_points?.length ?? 0) > 0;
    case "audience":
      return !!data.target_age_min && !!data.target_age_max;
    case "compliance":
      return (data.certifications?.length ?? 0) > 0;
    case "wheretobuy":
      return !!data.buy_link;
    case "founder":
      return !!brand.founder_name;
    case "visibility":
      return true;
  }
}

function getCompleteness(data: Product, brand: Brand): number {
  const filled = SECTIONS.filter((s) => isSectionFilled(s.key, data, brand)).length;
  const hasName = !!data.name;
  const hasPrice = data.retail_price_pence > 0;
  const total = SECTIONS.length + 2;
  return Math.round(((filled + (hasName ? 1 : 0) + (hasPrice ? 1 : 0)) / total) * 100);
}

export function ProductEditor({ product, brand, brandId }: ProductEditorProps) {
  const [data, setData] = useState<Product>(product);
  const [founderName, setFounderName] = useState(brand.founder_name ?? "");
  const [founderBio, setFounderBio] = useState(brand.founder_bio ?? "");
  const [openSections, setOpenSections] = useState<Set<SectionKey>>(new Set(["story"]));
  const [toast, setToast] = useState<string | null>(null);

  const save = useCallback(async () => {
    const res = await fetch(`/api/brands/${brandId}/products/${data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        retail_price_pence: data.retail_price_pence,
        buy_link: data.buy_link,
        selling_points: data.selling_points,
        target_age_min: data.target_age_min,
        target_age_max: data.target_age_max,
        target_gender: data.target_gender,
        skin_concerns: data.skin_concerns,
        lifestyle_interests: data.lifestyle_interests,
        price_sensitivity: data.price_sensitivity,
        commission_rate_pct: data.commission_rate_pct,
        certifications: data.certifications,
        regulatory_notes: data.regulatory_notes,
        channel_links: data.channel_links,
        visibility_level: data.visibility_level,
      }),
    });
    if (res.ok) {
      setToast("Changes saved automatically.");
      setTimeout(() => setToast(null), 2000);
    }
  }, [data, brandId]);

  const { trigger } = useAutoSave(save);

  function update(patch: Partial<Product>) {
    setData((prev) => ({ ...prev, ...patch }));
    trigger();
  }

  function toggleSection(key: SectionKey) {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const completeness = getCompleteness(data, brand);
  const currentVis = VISIBILITY_OPTIONS.find((v) => v.value === data.visibility_level) ?? VISIBILITY_OPTIONS[1];

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      {/* Left Sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-[var(--form-border-color)] bg-bg-panel lg:flex">
        <div className="border-b border-[var(--form-border-color)] p-6">
          <h1 className="font-serif text-lg font-bold text-text-primary">
            Product Editor
          </h1>
          <p className="mt-1 truncate text-xs text-text-muted">{data.name}</p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {SECTIONS.map((s) => {
            const filled = isSectionFilled(s.key, data, brand);
            return (
              <button
                key={s.key}
                onClick={() => {
                  setOpenSections((prev) => new Set([...prev, s.key]));
                  document.getElementById(`section-${s.key}`)?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex w-full items-center gap-3 rounded-[var(--form-radius)] px-3 py-2.5 text-left text-sm text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
              >
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${filled ? "bg-success-green" : "bg-bg-card"}`} />
                {s.title}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--form-border-color)] p-4">
          <div className="mb-2 flex justify-between text-xs text-text-muted">
            <span>Profile completeness</span>
            <span className="font-mono">{completeness}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-bg-card">
            <div
              className="h-full rounded-full bg-success-green transition-all"
              style={{ width: `${completeness}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Centre Editor */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[var(--form-border-color)] bg-bg-panel px-6 py-3">
          <div className="flex items-center gap-3">
            <span className={`h-2.5 w-2.5 rounded-full ${currentVis.dot}`} />
            <span className="text-xs text-text-secondary">{currentVis.label}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/product/${data.slug}`}
              target="_blank"
              className="flex items-center gap-1.5 rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview live page
            </Link>
            <button
              onClick={() => update({ status: "pending" })}
              className="rounded-[var(--form-radius)] bg-brand-red px-4 py-1.5 text-xs font-semibold text-text-primary transition-opacity hover:opacity-90"
            >
              Publish profile
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 lg:px-12">
          <div className="mx-auto max-w-3xl">
            {/* Profile Header */}
            <div className="mb-10 flex gap-6">
              <div className="flex gap-2">
                <div className="flex h-[180px] w-[180px] items-center justify-center rounded-xl border-2 border-dashed border-[var(--form-border-color)] bg-bg-card">
                  {data.hero_images?.[0] ? (
                    <Image
                      src={data.hero_images[0]}
                      alt={data.name}
                      width={180}
                      height={180}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-8 w-8 text-text-muted" />
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex h-[54px] w-[54px] items-center justify-center rounded-lg border border-dashed border-[var(--form-border-color)] bg-bg-card"
                    >
                      {data.hero_images?.[i] ? (
                        <Image
                          src={data.hero_images[i]}
                          alt=""
                          width={54}
                          height={54}
                          className="h-full w-full rounded-lg object-cover"
                        />
                      ) : (
                        <ImagePlus className="h-4 w-4 text-text-muted" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 space-y-3">
                <input
                  type="text"
                  value={data.name}
                  onChange={(e) => update({ name: e.target.value })}
                  placeholder="Product name"
                  className="w-full border-none bg-transparent font-serif text-2xl font-bold text-text-primary placeholder:text-text-muted focus:outline-none"
                />
                <input
                  type="text"
                  value={data.tagline ?? ""}
                  onChange={(e) => update({ tagline: e.target.value })}
                  placeholder="Tagline"
                  className="w-full border-none bg-transparent text-sm text-text-secondary placeholder:text-text-muted focus:outline-none"
                />
                <div className="flex gap-4">
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-sm text-amber-gold">£</span>
                    <input
                      type="number"
                      value={data.retail_price_pence ? (data.retail_price_pence / 100).toFixed(2) : ""}
                      onChange={(e) =>
                        update({ retail_price_pence: Math.round(Number(e.target.value) * 100) })
                      }
                      placeholder="0.00"
                      className="w-20 border-none bg-transparent font-mono text-sm text-amber-gold placeholder:text-text-muted focus:outline-none"
                      step="0.01"
                    />
                  </div>
                  <input
                    type="url"
                    value={data.buy_link ?? ""}
                    onChange={(e) => update({ buy_link: e.target.value })}
                    placeholder="Buy link"
                    className="flex-1 border-none bg-transparent text-sm text-text-secondary placeholder:text-text-muted focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-bg-card px-2.5 py-0.5 text-xs text-text-secondary">
                    {data.category}
                  </span>
                  {data.certifications?.map((c) => (
                    <span key={c} className="rounded-full bg-bg-card px-2.5 py-0.5 text-xs text-text-secondary">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Collapsible Sections */}
            {SECTIONS.map((section) => (
              <CollapsibleSection
                key={section.key}
                id={`section-${section.key}`}
                title={section.title}
                open={openSections.has(section.key)}
                onToggle={() => toggleSection(section.key)}
                filled={isSectionFilled(section.key, data, brand)}
              >
                <SectionContent
                  sectionKey={section.key}
                  data={data}
                  founderName={founderName}
                  founderBio={founderBio}
                  onUpdate={update}
                  onFounderNameChange={(v) => { setFounderName(v); trigger(); }}
                  onFounderBioChange={(v) => { setFounderBio(v); trigger(); }}
                />
              </CollapsibleSection>
            ))}
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[var(--form-radius)] bg-success-green px-4 py-2 text-sm font-medium text-bg-base shadow-lg">
            <Check className="mr-2 inline h-4 w-4" />
            {toast}
          </div>
        )}
      </main>
    </div>
  );
}

function CollapsibleSection({
  id,
  title,
  open,
  onToggle,
  filled,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  filled: boolean;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="mb-4 rounded-xl border border-[var(--form-border-color)] bg-bg-card">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 p-5 text-left"
      >
        {open ? (
          <ChevronDown className="h-4 w-4 text-text-muted" />
        ) : (
          <ChevronRight className="h-4 w-4 text-text-muted" />
        )}
        <span className={`h-2 w-2 rounded-full ${filled ? "bg-success-green" : "bg-bg-panel"}`} />
        <span className="text-sm font-medium text-text-primary">{title}</span>
      </button>
      {open && <div className="border-t border-[var(--form-border-color)] p-5">{children}</div>}
    </div>
  );
}

function SectionContent({
  sectionKey,
  data,
  founderName,
  founderBio,
  onUpdate,
  onFounderNameChange,
  onFounderBioChange,
}: {
  sectionKey: SectionKey;
  data: Product;
  founderName: string;
  founderBio: string;
  onUpdate: (patch: Partial<Product>) => void;
  onFounderNameChange: (v: string) => void;
  onFounderBioChange: (v: string) => void;
}) {
  switch (sectionKey) {
    case "story":
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary">Full description</label>
            <textarea
              value={data.description ?? ""}
              onChange={(e) => onUpdate({ description: e.target.value })}
              rows={5}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
              placeholder="Tell the story of your product. What problem does it solve? Why does it exist?"
            />
          </div>
        </div>
      );

    case "selling":
      return (
        <div className="space-y-3">
          <p className="text-xs text-text-muted">Up to 5 selling points, 120 characters each.</p>
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex gap-3">
              <span className="mt-2.5 font-mono text-xs text-amber-gold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex-1">
                <input
                  type="text"
                  maxLength={120}
                  value={data.selling_points?.[i] ?? ""}
                  onChange={(e) => {
                    const points = [...(data.selling_points ?? [])];
                    points[i] = e.target.value;
                    onUpdate({ selling_points: points });
                  }}
                  className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
                  placeholder={`Selling point ${i + 1}`}
                />
                <span className="mt-0.5 block text-right font-mono text-xs text-text-muted">
                  {(data.selling_points?.[i] ?? "").length}/120
                </span>
              </div>
            </div>
          ))}
        </div>
      );

    case "audience":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-text-secondary">Age min</label>
            <input
              type="number"
              value={data.target_age_min ?? ""}
              onChange={(e) => onUpdate({ target_age_min: Number(e.target.value) || null })}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Age max</label>
            <input
              type="number"
              value={data.target_age_max ?? ""}
              onChange={(e) => onUpdate({ target_age_max: Number(e.target.value) || null })}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Gender</label>
            <select
              value={data.target_gender ?? ""}
              onChange={(e) => onUpdate({ target_gender: e.target.value || null })}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            >
              <option value="">All genders</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Commission rate (%)</label>
            <input
              type="number"
              min={10}
              max={50}
              value={data.commission_rate_pct}
              onChange={(e) => onUpdate({ commission_rate_pct: Number(e.target.value) })}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
        </div>
      );

    case "compliance":
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary">Certifications</label>
            <p className="text-xs text-text-muted">Comma-separated: FDA, UKCA, CE, CPSR, etc.</p>
            <input
              type="text"
              value={data.certifications?.join(", ") ?? ""}
              onChange={(e) =>
                onUpdate({
                  certifications: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">
              Regulatory notes <span className="text-text-muted">(internal, not shown publicly)</span>
            </label>
            <textarea
              value={data.regulatory_notes ?? ""}
              onChange={(e) => onUpdate({ regulatory_notes: e.target.value })}
              rows={3}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
        </div>
      );

    case "wheretobuy":
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-text-secondary">Primary shop link</label>
            <input
              type="url"
              value={data.buy_link ?? ""}
              onChange={(e) => onUpdate({ buy_link: e.target.value })}
              placeholder="https://..."
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Other channels (one per line)</label>
            <textarea
              value={
                typeof data.channel_links === "string"
                  ? data.channel_links
                  : Array.isArray(data.channel_links)
                    ? (data.channel_links as string[]).join("\n")
                    : ""
              }
              onChange={(e) =>
                onUpdate({
                  channel_links: e.target.value.split("\n").filter(Boolean) as unknown as Tables<"products">["channel_links"],
                })
              }
              rows={3}
              placeholder="Amazon UK link&#10;TikTok Shop link&#10;Other channel link"
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
        </div>
      );

    case "founder":
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-text-secondary">Founder name</label>
            <input
              type="text"
              value={founderName}
              onChange={(e) => onFounderNameChange(e.target.value)}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">
              Short bio <span className="text-text-muted">({founderBio.length}/200)</span>
            </label>
            <textarea
              maxLength={200}
              value={founderBio}
              onChange={(e) => onFounderBioChange(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
            />
          </div>
        </div>
      );

    case "visibility":
      return (
        <div className="space-y-3">
          {VISIBILITY_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-start gap-3 rounded-[var(--form-radius)] border p-4 transition-colors ${
                data.visibility_level === opt.value
                  ? "border-amber-gold bg-amber-gold/5"
                  : "border-[var(--form-border-color)]"
              }`}
            >
              <input
                type="radio"
                name="visibility"
                value={opt.value}
                checked={data.visibility_level === opt.value}
                onChange={() => onUpdate({ visibility_level: opt.value })}
                className="mt-1 accent-[var(--amber-gold)]"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                  <span className="text-sm font-medium text-text-primary">{opt.label}</span>
                </div>
                <p className="mt-1 text-xs text-text-secondary">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>
      );
  }
}
