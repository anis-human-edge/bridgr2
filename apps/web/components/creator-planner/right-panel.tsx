"use client";

import { useCreatorPlannerStore } from "@/lib/creator-planner/store";
import { CreatorAnalysisSection } from "./creator-analysis-section";
import { MapPin, Globe, Clock, Zap, Target, TrendingUp } from "lucide-react";

const CREATOR_TOOLTIPS: Record<number, string> = {
  1: "Summarises the identity details you provided in step 1.",
  2: "Aggregates your platform data to show overall reach and strongest channel.",
  3: "Positions your niche based on categories, content style, and audience demographics you entered.",
  4: "Analyses brand compatibility based on your content types, past work, and commission expectations.",
  5: "Identifies growth areas using your goals, niche positioning, and current platform presence.",
};

export function CreatorRightPanel() {
  const analysisState = useCreatorPlannerStore((s) => s.analysisState);
  const data = useCreatorPlannerStore((s) => s.analysisData);
  const isAi = useCreatorPlannerStore((s) => s.isAiMode);

  return (
    <div className="space-y-4">
      <CreatorAnalysisSection
        number="01"
        title="Profile snapshot"
        state={analysisState.step1}
        isAiMode={isAi}
        tooltip={CREATOR_TOOLTIPS[1]}
      >
        {data.profileSnapshot && (
          <div className="space-y-2 text-xs">
            <KV icon={<Globe className="h-3 w-3" />} label="Name" value={data.profileSnapshot.name} />
            <KV icon={<MapPin className="h-3 w-3" />} label="Location" value={data.profileSnapshot.location} />
            <KV icon={<Globe className="h-3 w-3" />} label="Language" value={data.profileSnapshot.language} />
            <KV icon={<Clock className="h-3 w-3" />} label="Availability" value={data.profileSnapshot.availability} />
            <p className="mt-2 text-text-secondary">{data.profileSnapshot.summary}</p>
          </div>
        )}
      </CreatorAnalysisSection>

      <CreatorAnalysisSection
        number="02"
        title="Platform presence"
        state={analysisState.step2}
        isAiMode={isAi}
        tooltip={CREATOR_TOOLTIPS[2]}
      >
        {data.platformPresence && (
          <div className="space-y-2 text-xs">
            {data.platformPresence.platforms.map((p, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-text-secondary">
                  {p.name} ({p.handle})
                </span>
                <span className="font-mono text-text-primary">{p.reach}</span>
              </div>
            ))}
            <div className="mt-2 border-t border-[var(--form-border-color)] pt-2">
              <KV label="Total reach" value={data.platformPresence.totalReach} />
              <KV label="Strongest" value={data.platformPresence.strongestPlatform} />
            </div>
          </div>
        )}
      </CreatorAnalysisSection>

      <CreatorAnalysisSection
        number="03"
        title="Niche positioning"
        state={analysisState.step3}
        isAiMode={isAi}
        tooltip={CREATOR_TOOLTIPS[3]}
      >
        {data.nichePositioning && (
          <div className="space-y-2 text-xs">
            <div className="flex flex-wrap gap-1">
              {data.nichePositioning.categories.map((c) => (
                <Badge key={c} text={c} />
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {data.nichePositioning.contentStyles.map((s) => (
                <Badge key={s} text={s} variant="secondary" />
              ))}
            </div>
            <p className="text-text-secondary">{data.nichePositioning.audienceOverview}</p>
            <p className="mt-1 italic text-text-secondary">{data.nichePositioning.positioningStatement}</p>
          </div>
        )}
      </CreatorAnalysisSection>

      <CreatorAnalysisSection
        number="04"
        title="Brand fit"
        state={analysisState.step4}
        isAiMode={isAi}
        tooltip={CREATOR_TOOLTIPS[4]}
      >
        {data.brandFit && (
          <div className="space-y-2 text-xs">
            <div>
              <p className="mb-1 font-medium text-text-primary">Strengths</p>
              {data.brandFit.strengths.map((s, i) => (
                <div key={i} className="flex items-start gap-1.5 text-text-secondary">
                  <Zap className="mt-0.5 h-3 w-3 shrink-0 text-creator-green" />
                  {s}
                </div>
              ))}
            </div>
            <div>
              <p className="mb-1 font-medium text-text-primary">Ideal brand types</p>
              <div className="flex flex-wrap gap-1">
                {data.brandFit.idealBrandTypes.map((b) => (
                  <Badge key={b} text={b} />
                ))}
              </div>
            </div>
            <KV label="Commission" value={data.brandFit.commissionRange} />
            <KV label="Style" value={data.brandFit.collaborationStyle} />
          </div>
        )}
      </CreatorAnalysisSection>

      <CreatorAnalysisSection
        number="05"
        title="Growth opportunities"
        state={analysisState.step5}
        isAiMode={isAi}
        tooltip={CREATOR_TOOLTIPS[5]}
      >
        {data.growthOpportunity && (
          <div className="space-y-2 text-xs">
            <div>
              <p className="mb-1 font-medium text-text-primary">Opportunities</p>
              {data.growthOpportunity.opportunities.map((o, i) => (
                <div key={i} className="flex items-start gap-1.5 text-text-secondary">
                  <Target className="mt-0.5 h-3 w-3 shrink-0 text-ai-purple" />
                  {o}
                </div>
              ))}
            </div>
            <div>
              <p className="mb-1 font-medium text-text-primary">Recommended actions</p>
              {data.growthOpportunity.recommendedActions.map((a, i) => (
                <div key={i} className="flex items-start gap-1.5 text-text-secondary">
                  <TrendingUp className="mt-0.5 h-3 w-3 shrink-0 text-creator-green" />
                  {a}
                </div>
              ))}
            </div>
            <p className="mt-2 text-text-secondary">
              {data.growthOpportunity.sixMonthOutlook}
            </p>
          </div>
        )}
      </CreatorAnalysisSection>
    </div>
  );
}

function KV({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1 text-text-secondary">
        {icon}
        {label}
      </span>
      <span className="font-mono text-text-primary">{value}</span>
    </div>
  );
}

function Badge({
  text,
  variant = "primary",
}: {
  text: string;
  variant?: "primary" | "secondary";
}) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] ${
        variant === "primary"
          ? "bg-creator-green/10 text-creator-green"
          : "bg-bg-panel text-text-secondary"
      }`}
    >
      {text}
    </span>
  );
}
