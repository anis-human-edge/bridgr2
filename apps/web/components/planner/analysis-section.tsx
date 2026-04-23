"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";
import type { AnalysisState } from "@/lib/planner/types";
import { usePlannerStore } from "@/lib/planner/store";

const TOOLTIPS: Record<string, string> = {
  "01": "Product data is extracted from your inputs and cross-referenced with market databases to determine category positioning and regulatory status.",
  "02": "Market size is estimated using published industry reports and search volume data for your category and target market.",
  "03": "Target audience sizing uses demographic data and purchase behaviour research for your category and price point.",
  "04": "Buying behaviour analysis uses aggregated data on how consumers in your target segment discover and purchase similar products.",
  "05": "Creator matching analyses the active creator landscape in your category to estimate available partnership opportunities.",
  "06": "Competitive positioning is analysed using publicly available data on competitor pricing, distribution, and market presence.",
  "07": "Launch plan allocation uses category-specific ROAS benchmarks and platform performance data for similar product launches.",
  "08": "Market readiness is a composite assessment across all five steps, weighing market fit, competitive position, channel strategy, and risk factors.",
};

interface AnalysisSectionProps {
  number: string;
  title: string;
  state: AnalysisState;
  children: React.ReactNode;
}

function Shimmer() {
  return (
    <div className="animate-pulse space-y-3 p-4">
      <div className="h-3 w-3/4 rounded bg-bg-card-hover" />
      <div className="h-3 w-1/2 rounded bg-bg-card-hover" />
      <div className="h-8 w-full rounded bg-bg-card-hover" />
      <div className="h-3 w-2/3 rounded bg-bg-card-hover" />
    </div>
  );
}

function Tooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onClick={() => setShow(!show)}
        className="text-text-muted transition-colors hover:text-ai-purple"
        aria-label="How is this calculated?"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {show && (
        <div className="absolute right-0 bottom-full z-20 mb-2 w-60 rounded-lg border border-ai-purple/30 bg-bg-panel p-3 text-xs leading-relaxed text-text-secondary shadow-lg">
          {text}
        </div>
      )}
    </div>
  );
}

export function AnalysisSection({
  number,
  title,
  state,
  children,
}: AnalysisSectionProps) {
  const isAiMode = usePlannerStore((s) => s.isAiMode);
  const tooltip = TOOLTIPS[number];

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        state === "pending"
          ? "border-dashed border-[var(--form-border-color)] opacity-40"
          : state === "loading"
            ? "border-amber-gold/30 bg-bg-card/50"
            : isAiMode && state === "ready"
              ? "border-ai-purple/30 bg-bg-card"
              : "border-[var(--form-border-color)] bg-bg-card"
      }`}
    >
      <div className="mb-3 flex items-center gap-2">
        {isAiMode && state === "ready" && (
          <span className="text-xs text-ai-purple">&#10022;</span>
        )}
        <span className="font-mono text-xs text-amber-gold">{number}</span>
        <span className="text-sm font-medium text-text-primary">{title}</span>
        {state === "ready" && tooltip && (
          <div className="ml-auto">
            <Tooltip text={tooltip} />
          </div>
        )}
      </div>
      {state === "pending" && (
        <p className="text-xs text-text-muted">Awaiting analysis</p>
      )}
      {state === "loading" && <Shimmer />}
      {state === "ready" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
