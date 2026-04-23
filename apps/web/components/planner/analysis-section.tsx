"use client";

import { motion } from "framer-motion";
import type { AnalysisState } from "@/lib/planner/types";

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

export function AnalysisSection({
  number,
  title,
  state,
  children,
}: AnalysisSectionProps) {
  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        state === "pending"
          ? "border-dashed border-[var(--form-border-color)] opacity-40"
          : state === "loading"
            ? "border-amber-gold/30 bg-bg-card/50"
            : "border-[var(--form-border-color)] bg-bg-card"
      }`}
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="font-mono text-xs text-amber-gold">{number}</span>
        <span className="text-sm font-medium text-text-primary">{title}</span>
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
