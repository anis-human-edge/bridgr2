"use client";

import { useCreatorPlannerStore } from "@/lib/creator-planner/store";
import { DualHandleSlider } from "@/components/planner/dual-handle-slider";
import { TagInput } from "@/components/planner/tag-input";
import { Plus, Trash2 } from "lucide-react";
import type { PlatformEntry } from "@/lib/creator-planner/types";

const INPUT_CLS =
  "w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none";
const LABEL_CLS = "mb-1.5 block text-xs font-medium text-text-secondary";
const SELECT_CLS =
  "w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none";

const PLATFORMS = ["TikTok", "Instagram", "YouTube", "Twitter/X", "Substack"];
const FOLLOWER_RANGES = [
  "< 1K",
  "1K - 5K",
  "5K - 10K",
  "10K - 50K",
  "50K - 100K",
  "100K+",
];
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
const CONTENT_STYLE_SUGGESTIONS = [
  "Reviews",
  "Tutorials",
  "Unboxing",
  "Day-in-my-life",
  "Educational",
  "Before/after",
  "Comparisons",
  "Routines",
  "Hauls",
];
const CONTENT_TYPES = [
  "UGC",
  "Product reviews",
  "Tutorials",
  "Lifestyle content",
  "Educational",
  "Live streams",
];

export function Step1Form() {
  const data = useCreatorPlannerStore((s) => s.stepData.step1);
  const update = useCreatorPlannerStore((s) => s.updateStepData);

  return (
    <div className="space-y-5">
      <div>
        <label className={LABEL_CLS}>Display name</label>
        <input
          type="text"
          value={data.displayName}
          onChange={(e) => update("step1", { displayName: e.target.value })}
          placeholder="How you want to appear on Bridgr"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className={LABEL_CLS}>Bio (200 characters max)</label>
        <textarea
          value={data.bio}
          onChange={(e) =>
            update("step1", { bio: e.target.value.slice(0, 200) })
          }
          placeholder="A short summary of who you are and what you create"
          rows={3}
          className={INPUT_CLS}
        />
        <p className="mt-1 text-right text-[10px] text-text-muted">
          {data.bio.length}/200
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLS}>Location</label>
          <input
            type="text"
            value={data.location}
            onChange={(e) => update("step1", { location: e.target.value })}
            placeholder="e.g. London, UK"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Primary language</label>
          <select
            value={data.primaryLanguage}
            onChange={(e) => update("step1", { primaryLanguage: e.target.value })}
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
        <label className={LABEL_CLS}>Monthly availability (hours)</label>
        <input
          type="number"
          value={data.availabilityHours ?? ""}
          onChange={(e) =>
            update("step1", {
              availabilityHours: e.target.value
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
    </div>
  );
}

export function Step2Form() {
  const data = useCreatorPlannerStore((s) => s.stepData.step2);
  const update = useCreatorPlannerStore((s) => s.updateStepData);

  function addPlatform() {
    const used = new Set(data.platforms.map((p) => p.platform));
    const next = PLATFORMS.find((p) => !used.has(p));
    if (!next) return;
    update("step2", {
      platforms: [
        ...data.platforms,
        {
          platform: next,
          handle: "",
          url: "",
          followerRange: "",
          engagementRate: "",
          postingFrequency: "",
        },
      ],
    });
  }

  function updatePlatform(idx: number, changes: Partial<PlatformEntry>) {
    const updated = data.platforms.map((p, i) =>
      i === idx ? { ...p, ...changes } : p
    );
    update("step2", { platforms: updated });
  }

  function removePlatform(idx: number) {
    update("step2", {
      platforms: data.platforms.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="space-y-5">
      {data.platforms.map((p, idx) => (
        <div
          key={idx}
          className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <select
              value={p.platform}
              onChange={(e) =>
                updatePlatform(idx, { platform: e.target.value })
              }
              className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-1.5 text-sm font-medium text-text-primary"
            >
              {PLATFORMS.map((pl) => (
                <option key={pl} value={pl}>
                  {pl}
                </option>
              ))}
            </select>
            <button
              onClick={() => removePlatform(idx)}
              className="text-text-muted hover:text-brand-red"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Handle</label>
              <input
                type="text"
                value={p.handle}
                onChange={(e) =>
                  updatePlatform(idx, { handle: e.target.value })
                }
                placeholder="@yourhandle"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Profile URL</label>
              <input
                type="text"
                value={p.url}
                onChange={(e) =>
                  updatePlatform(idx, { url: e.target.value })
                }
                placeholder="https://..."
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Follower range</label>
              <select
                value={p.followerRange}
                onChange={(e) =>
                  updatePlatform(idx, { followerRange: e.target.value })
                }
                className={SELECT_CLS}
              >
                <option value="">Select range</option>
                {FOLLOWER_RANGES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Posting frequency</label>
              <select
                value={p.postingFrequency}
                onChange={(e) =>
                  updatePlatform(idx, { postingFrequency: e.target.value })
                }
                className={SELECT_CLS}
              >
                <option value="">Select</option>
                <option value="daily">Daily</option>
                <option value="3-5/week">3-5 per week</option>
                <option value="1-2/week">1-2 per week</option>
                <option value="weekly">Weekly</option>
                <option value="less">Less than weekly</option>
              </select>
            </div>
          </div>
        </div>
      ))}

      {data.platforms.length < PLATFORMS.length && (
        <button
          onClick={addPlatform}
          className="flex w-full items-center justify-center gap-2 rounded-[var(--form-radius)] border border-dashed border-[var(--form-border-color)] py-3 text-sm text-text-secondary transition-colors hover:border-creator-green hover:text-creator-green"
        >
          <Plus className="h-4 w-4" />
          Add platform
        </button>
      )}
    </div>
  );
}

export function Step3Form() {
  const data = useCreatorPlannerStore((s) => s.stepData.step3);
  const update = useCreatorPlannerStore((s) => s.updateStepData);

  return (
    <div className="space-y-5">
      <div>
        <label className={LABEL_CLS}>Categories (max 3)</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                if (data.categories.includes(cat)) {
                  update("step3", {
                    categories: data.categories.filter((c) => c !== cat),
                  });
                } else if (data.categories.length < 3) {
                  update("step3", {
                    categories: [...data.categories, cat],
                  });
                }
              }}
              className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                data.categories.includes(cat)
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
        <label className={LABEL_CLS}>Content style tags</label>
        <TagInput
          tags={data.contentStyleTags}
          onChange={(tags) => update("step3", { contentStyleTags: tags })}
          suggestions={CONTENT_STYLE_SUGGESTIONS}
          placeholder="Add a style tag..."
        />
      </div>

      <div>
        <label className={LABEL_CLS}>Audience age range</label>
        <DualHandleSlider
          min={13}
          max={65}
          valueMin={data.audienceAgeMin}
          valueMax={data.audienceAgeMax}
          onChange={(low, high) =>
            update("step3", {
              audienceAgeMin: low,
              audienceAgeMax: high,
            })
          }
        />
      </div>

      <div>
        <label className={LABEL_CLS}>Audience gender mix</label>
        <div className="flex gap-2">
          {["mostly_female", "mixed", "mostly_male"].map((g) => (
            <button
              key={g}
              onClick={() => update("step3", { audienceGenderMix: g })}
              className={`flex-1 rounded-[var(--form-radius)] border py-2 text-xs transition-colors ${
                data.audienceGenderMix === g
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
        <label className={LABEL_CLS}>Top audience countries</label>
        <TagInput
          tags={data.topCountries}
          onChange={(tags) => update("step3", { topCountries: tags })}
          suggestions={["UK", "US", "Australia", "Canada", "Ireland"]}
          placeholder="Add a country..."
        />
      </div>
    </div>
  );
}

export function Step4Form() {
  const data = useCreatorPlannerStore((s) => s.stepData.step4);
  const update = useCreatorPlannerStore((s) => s.updateStepData);

  return (
    <div className="space-y-5">
      <div>
        <label className={LABEL_CLS}>Brands you have worked with (optional)</label>
        <TagInput
          tags={data.previousBrands}
          onChange={(tags) => update("step4", { previousBrands: tags })}
          suggestions={[]}
          placeholder="Type a brand name and press Enter..."
        />
      </div>

      <div>
        <label className={LABEL_CLS}>Content types you produce</label>
        <div className="flex flex-wrap gap-2">
          {CONTENT_TYPES.map((ct) => (
            <button
              key={ct}
              onClick={() => {
                if (data.contentTypes.includes(ct)) {
                  update("step4", {
                    contentTypes: data.contentTypes.filter((c) => c !== ct),
                  });
                } else {
                  update("step4", {
                    contentTypes: [...data.contentTypes, ct],
                  });
                }
              }}
              className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                data.contentTypes.includes(ct)
                  ? "border-creator-green bg-creator-green/10 text-creator-green"
                  : "border-[var(--form-border-color)] text-text-secondary hover:border-creator-green/50"
              }`}
            >
              {ct}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={LABEL_CLS}>
          Commission expectation: {data.commissionExpectation}%
        </label>
        <div className="flex gap-2">
          {[10, 15, 20, 25, 30].map((rate) => (
            <button
              key={rate}
              onClick={() =>
                update("step4", { commissionExpectation: rate })
              }
              className={`flex-1 rounded-[var(--form-radius)] border py-2 text-xs transition-colors ${
                data.commissionExpectation === rate
                  ? "border-creator-green bg-creator-green/10 text-creator-green"
                  : "border-[var(--form-border-color)] text-text-secondary"
              }`}
            >
              {rate}%
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Step5Form() {
  const data = useCreatorPlannerStore((s) => s.stepData.step5);
  const update = useCreatorPlannerStore((s) => s.updateStepData);

  function addUrl() {
    if (data.featuredUrls.length >= 3) return;
    update("step5", { featuredUrls: [...data.featuredUrls, ""] });
  }

  function updateUrl(idx: number, val: string) {
    const updated = data.featuredUrls.map((u, i) => (i === idx ? val : u));
    update("step5", { featuredUrls: updated });
  }

  function removeUrl(idx: number) {
    update("step5", {
      featuredUrls: data.featuredUrls.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <label className={LABEL_CLS}>Featured content URLs (up to 3)</label>
        {data.featuredUrls.map((url, idx) => (
          <div key={idx} className="mb-2 flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => updateUrl(idx, e.target.value)}
              placeholder="https://tiktok.com/..."
              className={`${INPUT_CLS} flex-1`}
            />
            <button
              onClick={() => removeUrl(idx)}
              className="text-text-muted hover:text-brand-red"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {data.featuredUrls.length < 3 && (
          <button
            onClick={addUrl}
            className="flex items-center gap-1 text-xs text-creator-green transition-opacity hover:opacity-80"
          >
            <Plus className="h-3 w-3" />
            Add URL
          </button>
        )}
      </div>

      <div>
        <label className={LABEL_CLS}>6-month goals</label>
        <textarea
          value={data.sixMonthGoals}
          onChange={(e) => update("step5", { sixMonthGoals: e.target.value })}
          placeholder="What do you want to achieve in the next 6 months?"
          rows={3}
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className={LABEL_CLS}>What do you need from the platform?</label>
        <textarea
          value={data.platformNeeds}
          onChange={(e) => update("step5", { platformNeeds: e.target.value })}
          placeholder="What would help you succeed on Bridgr?"
          rows={3}
          className={INPUT_CLS}
        />
      </div>
    </div>
  );
}
