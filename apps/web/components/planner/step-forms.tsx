"use client";

import { usePlannerStore } from "@/lib/planner/store";
import { DualHandleSlider } from "./dual-handle-slider";
import { TagInput } from "./tag-input";
import { ChannelSelectionGrid } from "./channel-selection-grid";

const MARKETS = ["United Kingdom", "United States", "European Union", "Canada", "Australia", "Middle East", "South East Asia"];
const CATEGORIES = ["Skincare", "Health", "Wellness"];
const GENDERS = ["All genders", "Female", "Male", "Non-binary"];
const PRICE_TIERS = ["Budget", "Mid-range", "Premium", "Luxury"];
const PURCHASE_TRIGGERS = ["Social proof", "Expert recommendation", "Price discount", "Ingredient research", "Peer review", "Influencer content"];
const PRICE_POSITIONS = ["Below market", "At market", "Above market", "Premium"];
const COMPETITIVE_ADVANTAGES = ["Unique ingredients", "Price value", "Clinical backing", "Sustainability", "Brand story", "Creator partnerships", "Distribution reach"];
const TIMELINES = ["2 weeks", "4 weeks", "6 weeks", "8 weeks", "3 months", "6 months"];
const GOALS = ["Brand awareness", "Revenue generation", "Market entry", "Creator partnerships", "Content generation", "Retail readiness"];
const CERTIFICATION_SUGGESTIONS = ["FDA", "UKCA", "CE", "CPSR", "ISO 22716", "GMP", "Organic", "Vegan", "Cruelty-free"];

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-text-secondary">
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
    />
  );
}

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
    >
      <option value="">{placeholder || "Select..."}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="mt-1 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
    />
  );
}

export function Step1Form() {
  const data = usePlannerStore((s) => s.stepData.step1);
  const update = usePlannerStore((s) => s.updateStepData);

  function addLink() {
    update("step1", { salesChannelLinks: [...data.salesChannelLinks, ""] });
  }

  function updateLink(idx: number, val: string) {
    const links = [...data.salesChannelLinks];
    links[idx] = val;
    update("step1", { salesChannelLinks: links });
  }

  function removeLink(idx: number) {
    update("step1", {
      salesChannelLinks: data.salesChannelLinks.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <Label>Primary launch market</Label>
        <Select
          value={data.primaryMarket}
          onChange={(v) => update("step1", { primaryMarket: v })}
          options={MARKETS}
          placeholder="Select market"
        />
      </div>

      <div>
        <Label>Product category</Label>
        <Select
          value={data.productCategory}
          onChange={(v) => update("step1", { productCategory: v })}
          options={CATEGORIES}
          placeholder="Select category"
        />
      </div>

      <div>
        <Label>Sales channel links</Label>
        <div className="mt-1 space-y-2">
          {data.salesChannelLinks.map((link, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="url"
                value={link}
                onChange={(e) => updateLink(i, e.target.value)}
                placeholder="https://..."
                className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
              />
              {data.salesChannelLinks.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeLink(i)}
                  className="px-2 text-sm text-text-muted hover:text-text-primary"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addLink}
            className="text-sm text-amber-gold hover:underline"
          >
            + Add another link
          </button>
        </div>
      </div>

      <div>
        <Label>Product description</Label>
        <Textarea
          value={data.productDescription}
          onChange={(v) => update("step1", { productDescription: v })}
          placeholder="Describe your product, its key benefits, and what makes it different"
          rows={4}
        />
      </div>

      <div>
        <Label>Key claims</Label>
        <Textarea
          value={data.keyClaims}
          onChange={(v) => update("step1", { keyClaims: v })}
          placeholder="List the key claims you make about your product"
        />
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <Label>Retail price</Label>
          <Input
            type="number"
            value={data.retailPrice ?? ""}
            onChange={(e) =>
              update("step1", {
                retailPrice: e.target.value ? Number(e.target.value) : null,
              })
            }
            placeholder="35.00"
            min={0}
            step={0.01}
          />
        </div>
        <div className="w-24">
          <Label>Currency</Label>
          <Select
            value={data.currency}
            onChange={(v) => update("step1", { currency: v })}
            options={["GBP", "USD", "EUR"]}
          />
        </div>
      </div>

      <div>
        <Label>Compliance certifications</Label>
        <div className="mt-1">
          <TagInput
            tags={data.complianceCertifications}
            onChange={(tags) => update("step1", { complianceCertifications: tags })}
            suggestions={CERTIFICATION_SUGGESTIONS}
            placeholder="Type or select certifications"
          />
        </div>
      </div>

      <div>
        <Label>Additional target markets</Label>
        <div className="mt-1">
          <TagInput
            tags={data.additionalMarkets}
            onChange={(tags) => update("step1", { additionalMarkets: tags })}
            suggestions={MARKETS.filter((m) => m !== data.primaryMarket)}
            placeholder="Add target markets"
          />
        </div>
      </div>
    </div>
  );
}

export function Step2Form() {
  const data = usePlannerStore((s) => s.stepData.step2);
  const update = usePlannerStore((s) => s.updateStepData);

  return (
    <div className="space-y-5">
      <div>
        <Label>Age range</Label>
        <div className="mt-2">
          <DualHandleSlider
            valueMin={data.ageMin}
            valueMax={data.ageMax}
            onChange={(min, max) => update("step2", { ageMin: min, ageMax: max })}
          />
        </div>
      </div>

      <div>
        <Label>Primary gender</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => update("step2", { primaryGender: g })}
              className={`rounded-[var(--form-radius)] border px-4 py-2 text-sm transition-colors ${
                data.primaryGender === g
                  ? "border-amber-gold bg-amber-gold/10 text-amber-gold"
                  : "border-[var(--form-border-color)] text-text-secondary hover:border-amber-gold/30"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label>Skin concerns / health goals</Label>
        <div className="mt-1">
          <TagInput
            tags={data.skinConcerns}
            onChange={(tags) => update("step2", { skinConcerns: tags })}
            suggestions={["Acne", "Aging", "Dryness", "Hyperpigmentation", "Sensitivity", "Sun protection", "Redness", "Dark circles", "Oily skin", "Eczema"]}
            placeholder="Add concerns or goals"
          />
        </div>
      </div>

      <div>
        <Label>Lifestyle interests</Label>
        <div className="mt-1">
          <TagInput
            tags={data.lifestyleInterests}
            onChange={(tags) => update("step2", { lifestyleInterests: tags })}
            suggestions={["Fitness", "Yoga", "Clean eating", "Sustainability", "Minimalism", "Self-care", "Travel", "Fashion", "Wellness tech"]}
            placeholder="Add interests"
          />
        </div>
      </div>

      <div>
        <Label>Price sensitivity tier</Label>
        <Select
          value={data.priceSensitivity}
          onChange={(v) => update("step2", { priceSensitivity: v })}
          options={PRICE_TIERS}
          placeholder="Select tier"
        />
      </div>

      <div>
        <Label>Primary purchase trigger</Label>
        <Select
          value={data.primaryPurchaseTrigger}
          onChange={(v) => update("step2", { primaryPurchaseTrigger: v })}
          options={PURCHASE_TRIGGERS}
          placeholder="Select trigger"
        />
      </div>

      <div>
        <Label>Discovery channels</Label>
        <div className="mt-1">
          <TagInput
            tags={data.discoveryChannels}
            onChange={(tags) => update("step2", { discoveryChannels: tags })}
            suggestions={["TikTok", "Instagram", "YouTube", "Google Search", "Word of mouth", "Reddit", "Podcasts", "Email newsletters"]}
            placeholder="Where does your audience discover products?"
          />
        </div>
      </div>
    </div>
  );
}

export function Step3Form() {
  const data = usePlannerStore((s) => s.stepData.step3);
  const update = usePlannerStore((s) => s.updateStepData);

  function addCompetitor() {
    if (data.competitors.length >= 5) return;
    update("step3", { competitors: [...data.competitors, ""] });
  }

  function updateCompetitor(idx: number, val: string) {
    const comps = [...data.competitors];
    comps[idx] = val;
    update("step3", { competitors: comps });
  }

  function removeCompetitor(idx: number) {
    update("step3", {
      competitors: data.competitors.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <Label>Product name</Label>
        <Input
          type="text"
          value={data.productName}
          onChange={(e) => update("step3", { productName: e.target.value })}
          placeholder="Your product name"
        />
      </div>

      <div>
        <Label>Competitors (up to 5)</Label>
        <div className="mt-1 space-y-2">
          {data.competitors.map((comp, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={comp}
                onChange={(e) => updateCompetitor(i, e.target.value)}
                placeholder="Competitor name or URL"
                className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
              />
              {data.competitors.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeCompetitor(i)}
                  className="px-2 text-sm text-text-muted hover:text-text-primary"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          {data.competitors.length < 5 && (
            <button
              type="button"
              onClick={addCompetitor}
              className="text-sm text-amber-gold hover:underline"
            >
              + Add competitor
            </button>
          )}
        </div>
      </div>

      <div>
        <Label>Primary differentiation</Label>
        <Textarea
          value={data.primaryDifferentiation}
          onChange={(v) => update("step3", { primaryDifferentiation: v })}
          placeholder="What makes your product different from competitors?"
          rows={4}
        />
      </div>

      <div>
        <Label>Price positioning</Label>
        <Select
          value={data.pricePositioning}
          onChange={(v) => update("step3", { pricePositioning: v })}
          options={PRICE_POSITIONS}
          placeholder="Select positioning"
        />
      </div>

      <div>
        <Label>Primary competitive advantage</Label>
        <Select
          value={data.primaryCompetitiveAdvantage}
          onChange={(v) => update("step3", { primaryCompetitiveAdvantage: v })}
          options={COMPETITIVE_ADVANTAGES}
          placeholder="Select advantage"
        />
      </div>
    </div>
  );
}

export function Step4Form() {
  const data = usePlannerStore((s) => s.stepData.step4);
  const update = usePlannerStore((s) => s.updateStepData);

  return (
    <div className="space-y-5">
      <div>
        <Label>Channel selection</Label>
        <div className="mt-2">
          <ChannelSelectionGrid
            selected={data.channels}
            otherValue={data.channelOther}
            onSelectedChange={(channels) => update("step4", { channels })}
            onOtherChange={(channelOther) => update("step4", { channelOther })}
          />
        </div>
      </div>

      <div>
        <Label>
          Monthly marketing budget:{" "}
          <span className="font-mono text-amber-gold">
            £{data.monthlyBudget.toLocaleString()}
          </span>
        </Label>
        <input
          type="range"
          min={500}
          max={20000}
          step={500}
          value={data.monthlyBudget}
          onChange={(e) => update("step4", { monthlyBudget: Number(e.target.value) })}
          className="mt-2 w-full accent-[var(--amber-gold)]"
        />
        <div className="flex justify-between text-xs text-text-muted">
          <span>£500</span>
          <span>£20,000</span>
        </div>
      </div>

      <div>
        <Label>Launch timeline</Label>
        <Select
          value={data.launchTimeline}
          onChange={(v) => update("step4", { launchTimeline: v })}
          options={TIMELINES}
          placeholder="Select timeline"
        />
      </div>

      <div>
        <Label>Primary goal</Label>
        <Select
          value={data.primaryGoal}
          onChange={(v) => update("step4", { primaryGoal: v })}
          options={GOALS}
          placeholder="Select goal"
        />
      </div>

      <div>
        <Label>Target monthly revenue (£)</Label>
        <Input
          type="number"
          value={data.targetMonthlyRevenue ?? ""}
          onChange={(e) =>
            update("step4", {
              targetMonthlyRevenue: e.target.value ? Number(e.target.value) : null,
            })
          }
          placeholder="10000"
          min={0}
        />
      </div>
    </div>
  );
}

export function Step5Form() {
  const data = usePlannerStore((s) => s.stepData.step5);
  const update = usePlannerStore((s) => s.updateStepData);

  const commissionRates = [10, 15, 20, 25, 30];

  return (
    <div className="space-y-5">
      <div>
        <Label>Known risks or challenges</Label>
        <Textarea
          value={data.knownRisks}
          onChange={(v) => update("step5", { knownRisks: v })}
          placeholder="Any risks or challenges you foresee?"
          rows={3}
        />
      </div>

      <div>
        <Label>6-month commercial objectives</Label>
        <Textarea
          value={data.sixMonthObjectives}
          onChange={(v) => update("step5", { sixMonthObjectives: v })}
          placeholder="What do you want to achieve in 6 months?"
          rows={3}
        />
      </div>

      <div>
        <Label>Core value proposition</Label>
        <Textarea
          value={data.coreValueProposition}
          onChange={(v) => update("step5", { coreValueProposition: v })}
          placeholder="The single most compelling reason a customer should choose your product"
          rows={3}
        />
      </div>

      <div>
        <Label>Creator commission rate</Label>
        <div className="mt-2 flex gap-2">
          {commissionRates.map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => update("step5", { creatorCommissionRate: rate })}
              className={`flex-1 rounded-[var(--form-radius)] border py-2.5 text-sm font-medium transition-colors ${
                data.creatorCommissionRate === rate
                  ? "border-amber-gold bg-amber-gold/10 text-amber-gold"
                  : "border-[var(--form-border-color)] text-text-secondary hover:border-amber-gold/30"
              }`}
            >
              {rate}%
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label>Trial product allocation (units)</Label>
        <Input
          type="number"
          value={data.trialProductAllocation ?? ""}
          onChange={(e) =>
            update("step5", {
              trialProductAllocation: e.target.value ? Number(e.target.value) : null,
            })
          }
          placeholder="How many units for creator trials?"
          min={0}
        />
      </div>
    </div>
  );
}
