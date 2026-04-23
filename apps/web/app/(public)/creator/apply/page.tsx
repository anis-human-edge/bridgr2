"use client";

import { useState } from "react";
import { useCreatorPlannerStore } from "@/lib/creator-planner/store";
import {
  Step1Form,
  Step2Form,
  Step3Form,
  Step4Form,
  Step5Form,
} from "@/components/creator-planner/step-forms";
import { CreatorRightPanel } from "@/components/creator-planner/right-panel";
import { CreatorSignUpModal } from "@/components/creator-planner/creator-sign-up-modal";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Check,
  AlertTriangle,
} from "lucide-react";
import type { StepNumber } from "@/lib/creator-planner/types";

const STEP_TITLES: Record<StepNumber, string> = {
  1: "Identity",
  2: "Platforms",
  3: "Niche + Audience",
  4: "Brand Fit",
  5: "Portfolio + Goals",
};

export default function CreatorPlannerPage() {
  const currentStep = useCreatorPlannerStore((s) => s.currentStep);
  const setStep = useCreatorPlannerStore((s) => s.setStep);
  const analysisState = useCreatorPlannerStore((s) => s.analysisState);
  const runAnalysis = useCreatorPlannerStore((s) => s.runAnalysis);
  const analysisError = useCreatorPlannerStore((s) => s.analysisError);
  const [modalOpen, setModalOpen] = useState(false);

  const stepKey = `step${currentStep}` as keyof typeof analysisState;
  const isLoading = analysisState[stepKey] === "loading";

  function handleBack() {
    if (currentStep > 1) setStep((currentStep - 1) as StepNumber);
  }

  function handleNext() {
    if (currentStep < 5) setStep((currentStep + 1) as StepNumber);
  }

  async function handleAnalyse() {
    await runAnalysis(currentStep);
  }

  return (
    <div className="flex min-h-screen bg-bg-base">
      {/* Left sidebar */}
      <aside className="hidden w-[280px] shrink-0 flex-col border-r border-[var(--form-border-color)] bg-bg-panel p-6 md:flex">
        <h1 className="font-serif text-lg font-bold text-text-primary">
          Creator Planner
        </h1>
        <p className="mt-1 text-xs text-text-secondary">
          Build your creator profile in 5 steps
        </p>

        <nav className="mt-8 space-y-2">
          {([1, 2, 3, 4, 5] as StepNumber[]).map((s) => {
            const sk = `step${s}` as keyof typeof analysisState;
            const done = analysisState[sk] === "ready";
            const active = currentStep === s;
            return (
              <button
                key={s}
                onClick={() => setStep(s)}
                className={`flex w-full items-center gap-3 rounded-[var(--form-radius)] px-3 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? "bg-creator-green/10 text-creator-green"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                    done
                      ? "bg-creator-green text-text-primary"
                      : active
                        ? "border border-creator-green text-creator-green"
                        : "border border-[var(--form-border-color)] text-text-muted"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : s}
                </span>
                {STEP_TITLES[s]}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 w-full rounded-[var(--form-radius)] bg-creator-green py-2.5 text-center text-sm font-medium text-text-primary transition-opacity hover:opacity-90"
          >
            Save and sign up
          </button>
        </div>
      </aside>

      {/* Mobile step nav */}
      <div className="fixed top-0 z-30 flex w-full items-center gap-2 border-b border-[var(--form-border-color)] bg-bg-panel px-4 py-3 md:hidden">
        {([1, 2, 3, 4, 5] as StepNumber[]).map((s) => {
          const sk = `step${s}` as keyof typeof analysisState;
          const done = analysisState[sk] === "ready";
          const active = currentStep === s;
          return (
            <button
              key={s}
              onClick={() => setStep(s)}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                done
                  ? "bg-creator-green text-text-primary"
                  : active
                    ? "border-2 border-creator-green text-creator-green"
                    : "border border-[var(--form-border-color)] text-text-muted"
              }`}
            >
              {done ? <Check className="h-3 w-3" /> : s}
            </button>
          );
        })}
        <span className="ml-2 text-xs text-text-secondary">
          {STEP_TITLES[currentStep]}
        </span>
      </div>

      {/* Centre form */}
      <main className="flex min-w-0 flex-1 flex-col pt-16 md:pt-0">
        <div className="flex-1 overflow-y-auto px-6 py-8 md:px-10">
          <h2 className="font-serif text-xl font-bold text-text-primary">
            {STEP_TITLES[currentStep]}
          </h2>
          <p className="mt-1 mb-6 text-xs text-text-secondary">
            Step {currentStep} of 5
          </p>

          {analysisError && (
            <div className="mb-4 flex items-center gap-2 rounded-[var(--form-radius)] border border-manager-amber/30 bg-manager-amber/5 px-4 py-2.5 text-xs text-manager-amber">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {analysisError}
            </div>
          )}

          {currentStep === 1 && <Step1Form />}
          {currentStep === 2 && <Step2Form />}
          {currentStep === 3 && <Step3Form />}
          {currentStep === 4 && <Step4Form />}
          {currentStep === 5 && <Step5Form />}

          {/* Mobile right panel */}
          <details className="mt-8 xl:hidden">
            <summary className="cursor-pointer text-sm font-medium text-creator-green">
              View profile preview
            </summary>
            <div className="mt-4">
              <CreatorRightPanel />
            </div>
          </details>
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between border-t border-[var(--form-border-color)] bg-bg-panel px-6 py-3">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="flex items-center gap-1 text-sm text-text-secondary transition-colors hover:text-text-primary disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>

          <button
            onClick={handleAnalyse}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-[var(--form-radius)] bg-ai-purple px-5 py-2 text-sm font-medium text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "✦ Analyse"
            )}
          </button>

          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-1 text-sm font-medium text-creator-green transition-opacity hover:opacity-80"
            >
              Next step
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => setModalOpen(true)}
              className="rounded-[var(--form-radius)] bg-creator-green px-5 py-2 text-sm font-medium text-text-primary transition-opacity hover:opacity-90"
            >
              Save and sign up
            </button>
          )}
        </div>
      </main>

      {/* Right panel */}
      <aside className="hidden w-[420px] shrink-0 overflow-y-auto border-l border-[var(--form-border-color)] bg-bg-panel p-6 xl:block">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Creator profile preview
        </h3>
        <CreatorRightPanel />
      </aside>

      <CreatorSignUpModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
