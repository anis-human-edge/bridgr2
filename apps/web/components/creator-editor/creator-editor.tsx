"use client";

import { useState, useCallback, useRef } from "react";
import type { Tables, Json } from "@bridgr/types";
import { useAutoSave } from "@/lib/hooks/use-auto-save";
import { TagInput } from "@/components/planner/tag-input";
import {
  User,
  Globe,
  Video,
  Tag,
  Users,
  Clock,
  Eye,
  Check,
  Plus,
  Trash2,
} from "lucide-react";

type Creator = Tables<"creators">;

const INPUT_CLS =
  "w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none";
const LABEL_CLS = "mb-1.5 block text-xs font-medium text-text-secondary";
const SELECT_CLS =
  "w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none";

const SECTIONS = [
  { id: "identity", label: "Identity", icon: User },
  { id: "platforms", label: "Platform links", icon: Globe },
  { id: "featured", label: "Featured content", icon: Video },
  { id: "categories", label: "Categories + style", icon: Tag },
  { id: "audience", label: "Audience", icon: Users },
  { id: "availability", label: "Availability + rates", icon: Clock },
  { id: "visibility", label: "Visibility", icon: Eye },
] as const;

const CATEGORIES = [
  "Skincare", "Haircare", "Wellness", "Supplements",
  "Fragrance", "Body care", "Oral care", "Sexual wellness",
];

const VISIBILITY_LEVELS = [
  { value: "open_all", label: "Open to all", desc: "Full profile visible to everyone" },
  { value: "open_to_brands", label: "Open to brands", desc: "Follower counts shown as ranges" },
  { value: "selective", label: "Selective", desc: "Visible only to brands you have engaged with" },
  { value: "private", label: "Private", desc: "Hidden from all brand searches" },
] as const;

export function CreatorEditor({ creator }: { creator: Creator }) {
  const [data, setData] = useState(creator);
  const [activeSection, setActiveSection] = useState("identity");
  const dataRef = useRef(data);

  const save = useCallback(async () => {
    const current = dataRef.current;
    await fetch(`/api/creators/${current.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        display_name: current.display_name,
        bio: current.bio,
        location: current.location,
        primary_language: current.primary_language,
        avatar_url: current.avatar_url,
        product_categories: current.product_categories,
        sub_niches: current.sub_niches,
        content_approaches: current.content_approaches,
        content_format: current.content_format,
        creator_role: current.creator_role,
        audience_profile: current.audience_profile,
        monthly_availability_hours: current.monthly_availability_hours,
        authority_pillar: current.authority_pillar,
        strength_pitch: current.strength_pitch,
        visibility_level: current.visibility_level,
        collaboration_preferences: current.collaboration_preferences,
      }),
    });
  }, []);

  const { trigger, saving, lastSaved } = useAutoSave(save);

  function update(changes: Partial<Creator>) {
    setData((prev) => {
      const next = { ...prev, ...changes };
      dataRef.current = next;
      trigger();
      return next;
    });
  }

  const audienceProfile = (data.audience_profile ?? {}) as Record<string, unknown>;
  const collabPrefs = (data.collaboration_preferences ?? {}) as Record<string, unknown>;
  const featuredUrls = (collabPrefs.featuredUrls ?? []) as string[];

  function updateAudience(changes: Record<string, unknown>) {
    update({
      audience_profile: { ...audienceProfile, ...changes } as Json,
    });
  }

  function updateCollabPrefs(changes: Record<string, unknown>) {
    update({
      collaboration_preferences: { ...collabPrefs, ...changes } as Json,
    });
  }

  return (
    <div className="flex">
      {/* Left sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-[var(--form-border-color)] bg-bg-panel md:block">
        <div className="sticky top-0 p-6">
          <h2 className="font-serif text-lg font-bold text-text-primary">
            Edit Profile
          </h2>

          {/* Save indicator */}
          <div className="mt-2 flex items-center gap-2 text-[10px]">
            {saving ? (
              <span className="text-text-muted">Saving...</span>
            ) : lastSaved ? (
              <span className="flex items-center gap-1 text-creator-green">
                <Check className="h-3 w-3" />
                Saved
              </span>
            ) : null}
          </div>

          <nav className="mt-6 space-y-1">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setActiveSection(s.id);
                    document
                      .getElementById(`section-${s.id}`)
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-[var(--form-radius)] px-3 py-2 text-xs transition-colors ${
                    activeSection === s.id
                      ? "bg-creator-green/10 text-creator-green"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main editor */}
      <main className="min-w-0 flex-1 px-6 py-8 md:px-10">
        <div className="mx-auto max-w-2xl space-y-10">
          {/* Identity */}
          <section id="section-identity">
            <h3 className="mb-4 font-serif text-lg font-bold text-text-primary">
              Identity
            </h3>
            <div className="space-y-4">
              <div>
                <label className={LABEL_CLS}>Display name</label>
                <input
                  type="text"
                  value={data.display_name}
                  onChange={(e) => update({ display_name: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Bio</label>
                <textarea
                  value={data.bio ?? ""}
                  onChange={(e) => update({ bio: e.target.value })}
                  rows={3}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLS}>Location</label>
                  <input
                    type="text"
                    value={data.location ?? ""}
                    onChange={(e) => update({ location: e.target.value })}
                    placeholder="e.g. London, UK"
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Primary language</label>
                  <select
                    value={data.primary_language ?? "English"}
                    onChange={(e) =>
                      update({ primary_language: e.target.value })
                    }
                    className={SELECT_CLS}
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="Arabic">Arabic</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Strength pitch</label>
                <textarea
                  value={data.strength_pitch ?? ""}
                  onChange={(e) => update({ strength_pitch: e.target.value })}
                  placeholder="What makes you stand out as a creator?"
                  rows={2}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          </section>

          {/* Platform links */}
          <section id="section-platforms">
            <h3 className="mb-4 font-serif text-lg font-bold text-text-primary">
              Platform links
            </h3>
            <PlatformLinks
              platforms={(audienceProfile.platforms ?? []) as PlatformLink[]}
              onChange={(platforms) => updateAudience({ platforms })}
            />
          </section>

          {/* Featured content */}
          <section id="section-featured">
            <h3 className="mb-4 font-serif text-lg font-bold text-text-primary">
              Featured content
            </h3>
            <FeaturedUrls
              urls={featuredUrls}
              onChange={(urls) => updateCollabPrefs({ featuredUrls: urls })}
            />
          </section>

          {/* Categories + style */}
          <section id="section-categories">
            <h3 className="mb-4 font-serif text-lg font-bold text-text-primary">
              Categories + content style
            </h3>
            <div className="space-y-4">
              <div>
                <label className={LABEL_CLS}>Categories (max 3)</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        const cats = data.product_categories;
                        if (cats.includes(cat)) {
                          update({
                            product_categories: cats.filter((c) => c !== cat),
                          });
                        } else if (cats.length < 3) {
                          update({
                            product_categories: [...cats, cat],
                          });
                        }
                      }}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        data.product_categories.includes(cat)
                          ? "border-creator-green bg-creator-green/10 text-creator-green"
                          : "border-[var(--form-border-color)] text-text-secondary hover:border-creator-green/50"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Sub-niches</label>
                <TagInput
                  tags={data.sub_niches}
                  onChange={(tags) => update({ sub_niches: tags })}
                  suggestions={[]}
                  placeholder="Add a sub-niche..."
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Content approaches</label>
                <TagInput
                  tags={data.content_approaches}
                  onChange={(tags) => update({ content_approaches: tags })}
                  suggestions={["Reviews", "Tutorials", "Unboxing", "Routines", "Day-in-my-life", "Educational"]}
                  placeholder="Add an approach..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLS}>Content format</label>
                  <select
                    value={data.content_format ?? ""}
                    onChange={(e) => update({ content_format: e.target.value || null })}
                    className={SELECT_CLS}
                  >
                    <option value="">Select</option>
                    <option value="short_video">Short video</option>
                    <option value="long_video">Long video</option>
                    <option value="static_post">Static post</option>
                    <option value="blog">Blog/article</option>
                    <option value="live">Live stream</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLS}>Creator type</label>
                  <select
                    value={data.creator_role ?? ""}
                    onChange={(e) => update({ creator_role: e.target.value || null })}
                    className={SELECT_CLS}
                  >
                    <option value="">Select</option>
                    <option value="ugc">UGC</option>
                    <option value="influencer">Influencer</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Audience */}
          <section id="section-audience">
            <h3 className="mb-4 font-serif text-lg font-bold text-text-primary">
              Audience snapshot
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLS}>Age range min</label>
                  <input
                    type="number"
                    value={(audienceProfile.ageMin as number) ?? 18}
                    onChange={(e) =>
                      updateAudience({ ageMin: Number(e.target.value) })
                    }
                    min={13}
                    max={65}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Age range max</label>
                  <input
                    type="number"
                    value={(audienceProfile.ageMax as number) ?? 44}
                    onChange={(e) =>
                      updateAudience({ ageMax: Number(e.target.value) })
                    }
                    min={13}
                    max={65}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Gender mix</label>
                <div className="flex gap-2">
                  {["mostly_female", "mixed", "mostly_male"].map((g) => (
                    <button
                      key={g}
                      onClick={() => updateAudience({ genderMix: g })}
                      className={`flex-1 rounded-[var(--form-radius)] border py-2 text-xs transition-colors ${
                        audienceProfile.genderMix === g
                          ? "border-creator-green bg-creator-green/10 text-creator-green"
                          : "border-[var(--form-border-color)] text-text-secondary"
                      }`}
                    >
                      {g === "mostly_female"
                        ? "Mostly female"
                        : g === "mixed"
                          ? "Mixed"
                          : "Mostly male"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Top countries</label>
                <TagInput
                  tags={(audienceProfile.topCountries as string[]) ?? []}
                  onChange={(tags) => updateAudience({ topCountries: tags })}
                  suggestions={["UK", "US", "Australia", "Canada", "Ireland"]}
                  placeholder="Add a country..."
                />
              </div>
            </div>
          </section>

          {/* Availability + rates */}
          <section id="section-availability">
            <h3 className="mb-4 font-serif text-lg font-bold text-text-primary">
              Availability + rates
            </h3>
            <div className="space-y-4">
              <div>
                <label className={LABEL_CLS}>Monthly availability (hours)</label>
                <input
                  type="number"
                  value={data.monthly_availability_hours ?? ""}
                  onChange={(e) =>
                    update({
                      monthly_availability_hours: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                  placeholder="e.g. 20"
                  min={1}
                  max={200}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Authority pillar</label>
                <input
                  type="text"
                  value={data.authority_pillar ?? ""}
                  onChange={(e) =>
                    update({ authority_pillar: e.target.value || null })
                  }
                  placeholder="e.g. Sensitive skin specialist"
                  className={INPUT_CLS}
                />
              </div>
            </div>
          </section>

          {/* Visibility */}
          <section id="section-visibility">
            <h3 className="mb-4 font-serif text-lg font-bold text-text-primary">
              Visibility settings
            </h3>
            <div className="space-y-3">
              {VISIBILITY_LEVELS.map((v) => (
                <button
                  key={v.value}
                  onClick={() =>
                    update({
                      visibility_level: v.value as Creator["visibility_level"],
                    })
                  }
                  className={`flex w-full items-start gap-3 rounded-[var(--form-radius)] border p-4 text-left transition-colors ${
                    data.visibility_level === v.value
                      ? "border-creator-green bg-creator-green/5"
                      : "border-[var(--form-border-color)] hover:border-creator-green/30"
                  }`}
                >
                  <div
                    className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${
                      data.visibility_level === v.value
                        ? "border-creator-green bg-creator-green"
                        : "border-[var(--form-border-color)]"
                    }`}
                  >
                    {data.visibility_level === v.value && (
                      <Check className="h-3 w-3 text-text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {v.label}
                    </p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {v.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

type PlatformLink = {
  platform: string;
  handle: string;
  url: string;
  followerRange: string;
};

function PlatformLinks({
  platforms,
  onChange,
}: {
  platforms: PlatformLink[];
  onChange: (platforms: PlatformLink[]) => void;
}) {
  function add() {
    if (platforms.length >= 8) return;
    onChange([
      ...platforms,
      { platform: "", handle: "", url: "", followerRange: "" },
    ]);
  }

  function update(idx: number, changes: Partial<PlatformLink>) {
    onChange(platforms.map((p, i) => (i === idx ? { ...p, ...changes } : p)));
  }

  function remove(idx: number) {
    onChange(platforms.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      {platforms.map((p, idx) => (
        <div
          key={idx}
          className="flex items-start gap-3 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-3"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={p.platform}
                onChange={(e) => update(idx, { platform: e.target.value })}
                placeholder="Platform name"
                className={INPUT_CLS}
              />
              <input
                type="text"
                value={p.handle}
                onChange={(e) => update(idx, { handle: e.target.value })}
                placeholder="@handle"
                className={INPUT_CLS}
              />
            </div>
            <input
              type="url"
              value={p.url}
              onChange={(e) => update(idx, { url: e.target.value })}
              placeholder="Profile URL"
              className={INPUT_CLS}
            />
          </div>
          <button
            onClick={() => remove(idx)}
            className="mt-2 text-text-muted hover:text-brand-red"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      {platforms.length < 8 && (
        <button
          onClick={add}
          className="flex w-full items-center justify-center gap-2 rounded-[var(--form-radius)] border border-dashed border-[var(--form-border-color)] py-3 text-sm text-text-secondary transition-colors hover:border-creator-green hover:text-creator-green"
        >
          <Plus className="h-4 w-4" />
          Add platform
        </button>
      )}
    </div>
  );
}

function FeaturedUrls({
  urls,
  onChange,
}: {
  urls: string[];
  onChange: (urls: string[]) => void;
}) {
  function add() {
    if (urls.length >= 3) return;
    onChange([...urls, ""]);
  }

  function update(idx: number, val: string) {
    onChange(urls.map((u, i) => (i === idx ? val : u)));
  }

  function remove(idx: number) {
    onChange(urls.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-text-secondary">
        Add up to 3 URLs to your best content.
      </p>
      {urls.map((url, idx) => (
        <div key={idx} className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => update(idx, e.target.value)}
            placeholder="https://tiktok.com/..."
            className={`${INPUT_CLS} flex-1`}
          />
          <button
            onClick={() => remove(idx)}
            className="text-text-muted hover:text-brand-red"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      {urls.length < 3 && (
        <button
          onClick={add}
          className="flex items-center gap-1 text-xs text-creator-green transition-opacity hover:opacity-80"
        >
          <Plus className="h-3 w-3" />
          Add URL
        </button>
      )}
    </div>
  );
}
