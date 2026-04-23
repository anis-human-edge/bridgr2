"use client";

import { usePlannerStore } from "@/lib/planner/store";
import { AnalysisSection } from "./analysis-section";
import { ScoreRing } from "./score-ring";

function Bar({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-text-secondary">{label}</span>
        <span className="font-mono text-amber-gold">{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-bg-panel">
        <div className="h-full rounded-full bg-amber-gold/60" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function KV({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-text-muted">{label}</span>
      <span className="font-mono text-text-primary">{value}</span>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-bg-panel p-3 text-center">
      <div className="font-serif text-xl font-bold text-amber-gold">{value}</div>
      <div className="mt-1 text-xs text-text-muted">{label}</div>
    </div>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="inline-block rounded-full bg-bg-panel px-2.5 py-1 text-xs text-text-secondary">
      {text}
    </span>
  );
}

export function RightPanel() {
  const analysis = usePlannerStore((s) => s.analysisData);
  const states = usePlannerStore((s) => s.analysisState);

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-lg font-bold text-text-primary">
        Product Intelligence Profile
      </h2>

      {/* 01 Product */}
      <AnalysisSection number="01" title="Product" state={states.step1}>
        {analysis.product && (
          <div className="space-y-3">
            <KV label="Category" value={analysis.product.category} />
            <KV label="Sub-type" value={analysis.product.subType} />
            <KV label="Price" value={analysis.product.price} />
            <KV label="Regulatory" value={analysis.product.regulatoryStatus} />
            <div className="flex flex-wrap gap-1.5">
              {analysis.product.certifications.map((c) => (
                <Badge key={c} text={c} />
              ))}
            </div>
          </div>
        )}
      </AnalysisSection>

      {/* 02 Market Size */}
      <AnalysisSection number="02" title="Market Size" state={states.step1}>
        {analysis.marketSize && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Tile label="Market Value" value={analysis.marketSize.marketValue} />
              <Tile label="Growth Rate" value={analysis.marketSize.growthRate} />
            </div>
            <div className="space-y-2">
              {analysis.marketSize.channelCoverage.map((ch) => (
                <Bar key={ch.channel} label={ch.channel} value={ch.coverage} />
              ))}
            </div>
          </div>
        )}
      </AnalysisSection>

      {/* 03 Target Audience */}
      <AnalysisSection number="03" title="Target Audience" state={states.step2}>
        {analysis.targetAudience && (
          <div className="space-y-2">
            <KV label="Age Range" value={analysis.targetAudience.ageRange} />
            <KV label="Gender" value={analysis.targetAudience.gender} />
            <KV label="Price Tier" value={analysis.targetAudience.priceTier} />
            <KV label="Trigger" value={analysis.targetAudience.trigger} />
            <Tile label="Addressable Pool" value={analysis.targetAudience.addressablePool} />
          </div>
        )}
      </AnalysisSection>

      {/* 04 Buying Behaviour */}
      <AnalysisSection number="04" title="Buying Behaviour" state={states.step2}>
        {analysis.buyingBehaviour && (
          <div className="space-y-2">
            {analysis.buyingBehaviour.discoveryChannels.map((ch) => (
              <Bar key={ch.channel} label={ch.channel} value={ch.percentage} />
            ))}
          </div>
        )}
      </AnalysisSection>

      {/* 05 Creator Match */}
      <AnalysisSection number="05" title="Creator Match" state={states.step2}>
        {analysis.creatorMatch && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Tile label="Creator Pool" value={analysis.creatorMatch.poolCount} />
              <Tile label="Avg Engagement" value={analysis.creatorMatch.avgEngagement} />
            </div>
            <div className="space-y-2">
              {analysis.creatorMatch.nicheBreakdown.map((n) => (
                <Bar key={n.niche} label={n.niche} value={n.percentage} />
              ))}
            </div>
          </div>
        )}
      </AnalysisSection>

      {/* 06 Competitive Position */}
      <AnalysisSection number="06" title="Competitive Position" state={states.step3}>
        {analysis.competitivePosition && (
          <div className="space-y-3">
            <p className="text-xs text-text-secondary">
              {analysis.competitivePosition.differentiation}
            </p>
            <div className="space-y-2">
              {analysis.competitivePosition.competitors.map((c) => (
                <div
                  key={c.name}
                  className="rounded-lg bg-bg-panel p-3 text-sm"
                >
                  <div className="font-medium text-text-primary">{c.name}</div>
                  <div className="mt-1 flex justify-between text-xs text-text-muted">
                    <span>{c.positioning}</span>
                    <span className="text-amber-gold">{c.edge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </AnalysisSection>

      {/* 07 Launch Plan */}
      <AnalysisSection number="07" title="Launch Plan" state={states.step4}>
        {analysis.launchPlan && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Tile label="Monthly Budget" value={analysis.launchPlan.budget} />
              <Tile label="Est. ROAS" value={analysis.launchPlan.roasEstimate} />
            </div>
            <div className="space-y-2">
              {analysis.launchPlan.channelAllocations.map((ch) => (
                <div key={ch.channel} className="flex items-center justify-between rounded-lg bg-bg-panel px-3 py-2 text-xs">
                  <span className="text-text-secondary">{ch.channel}</span>
                  <span className="font-mono text-text-primary">{ch.amount}</span>
                  <span className="font-mono text-amber-gold">{ch.roi}</span>
                </div>
              ))}
            </div>
            <KV label="Timeline" value={analysis.launchPlan.timeline} />
            <KV label="Revenue Target" value={analysis.launchPlan.revenueTarget} />
          </div>
        )}
      </AnalysisSection>

      {/* 08 Market Readiness */}
      <AnalysisSection number="08" title="Market Readiness" state={states.step5}>
        {analysis.marketReadiness && (
          <div className="space-y-4">
            <div className="flex justify-center">
              <ScoreRing score={analysis.marketReadiness.score} />
            </div>
            <p className="text-center text-sm font-medium text-text-primary">
              {analysis.marketReadiness.verdict}
            </p>
            <div className="space-y-2">
              {analysis.marketReadiness.risks.map((r) => (
                <div key={r} className="flex gap-2 text-xs">
                  <span className="text-brand-red">Risk</span>
                  <span className="text-text-secondary">{r}</span>
                </div>
              ))}
              {analysis.marketReadiness.opportunities.map((o) => (
                <div key={o} className="flex gap-2 text-xs">
                  <span className="text-creator-green">Opp.</span>
                  <span className="text-text-secondary">{o}</span>
                </div>
              ))}
              {analysis.marketReadiness.actions.map((a) => (
                <div key={a} className="flex gap-2 text-xs">
                  <span className="text-amber-gold">Action</span>
                  <span className="text-text-secondary">{a}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </AnalysisSection>
    </div>
  );
}
