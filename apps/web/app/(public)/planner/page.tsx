"use client";

import { useState, useEffect, useRef } from "react";
import { usePlannerStore } from "@/lib/planner/store";
import { Step1Form, Step2Form, Step3Form, Step4Form, Step5Form } from "@/components/planner/step-forms";
import { RightPanel } from "@/components/planner/right-panel";
import { SignUpModal } from "@/components/planner/sign-up-modal";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { StepNumber } from "@/lib/planner/types";

const STEPS: { number: StepNumber; title: string }[] = [
  { number: 1, title: "Market Footprint" },
  { number: 2, title: "Customer Profile" },
  { number: 3, title: "Competitive Position" },
  { number: 4, title: "Go-to-Market" },
  { number: 5, title: "Launch Briefing" },
];

function StepForm({ step }: { step: StepNumber }) {
  switch (step) {
    case 1: return <Step1Form />;
    case 2: return <Step2Form />;
    case 3: return <Step3Form />;
    case 4: return <Step4Form />;
    case 5: return <Step5Form />;
  }
}

export default function PlannerPage() {
  const currentStep = usePlannerStore((s) => s.currentStep);
  const setStep = usePlannerStore((s) => s.setStep);
  const analysisState = usePlannerStore((s) => s.analysisState);
  const runAnalysis = usePlannerStore((s) => s.runAnalysis);
  const analysisError = usePlannerStore((s) => s.analysisError);
  const isAiMode = usePlannerStore((s) => s.isAiMode);
  const [showModal, setShowModal] = useState(false);
  const autoTriggered = useRef(false);

  useEffect(() => {
    if (analysisState.step5 === "ready" && !autoTriggered.current) {
      autoTriggered.current = true;
      const timer = setTimeout(() => setShowModal(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [analysisState.step5]);

  const stepKey = `step${currentStep}` as `step${StepNumber}`;
  const isLoading = analysisState[stepKey] === "loading";
  const isDone = analysisState[stepKey] === "ready";

  const completedSteps = (Object.keys(analysisState) as Array<keyof typeof analysisState>)
    .filter((k) => analysisState[k] === "ready")
    .length;
  const progress = (completedSteps / 5) * 100;

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      {/* Left Sidebar */}
      <aside className="hidden w-[280px] shrink-0 flex-col border-r border-[var(--form-border-color)] bg-bg-panel lg:flex">
        <div className="p-6">
          <h1 className="font-serif text-lg font-bold text-text-primary">
            Bridgr
          </h1>
          <p className="mt-1 text-xs text-text-muted">Brand Intelligence Planner</p>
        </div>

        <nav className="flex-1 px-4 py-2">
          {STEPS.map((s) => {
            const key = `step${s.number}` as `step${StepNumber}`;
            const state = analysisState[key];
            const isActive = currentStep === s.number;

            return (
              <button
                key={s.number}
                onClick={() => setStep(s.number)}
                className={`mb-1 flex w-full items-center gap-3 rounded-[var(--form-radius)] px-4 py-3 text-left transition-colors ${
                  isActive
                    ? "bg-bg-card text-text-primary"
                    : "text-text-secondary hover:bg-bg-card/50 hover:text-text-primary"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    state === "ready"
                      ? "bg-success-green text-bg-base"
                      : isActive
                        ? "bg-amber-gold text-bg-base"
                        : "border border-[var(--form-border-color)] text-text-muted"
                  }`}
                >
                  {state === "ready" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    s.number
                  )}
                </span>
                <span className="text-sm">{s.title}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--form-border-color)] p-4">
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="mb-4 w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-3 py-2 text-xs text-text-secondary transition-colors hover:border-amber-gold/30 hover:text-text-primary"
          >
            Preview sign-up
          </button>
          <div className="mb-2 flex justify-between text-xs text-text-muted">
            <span>Progress</span>
            <span className="font-mono">{completedSteps}/5</span>
          </div>
          <div className="h-1.5 rounded-full bg-bg-card">
            <div
              className="h-full rounded-full bg-amber-gold transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-4 font-mono text-[10px] text-text-muted">
            v1.0 — Demo Mode
          </p>
        </div>
      </aside>

      {/* Mobile Step Nav */}
      <div className="fixed top-0 right-0 left-0 z-20 flex items-center gap-2 border-b border-[var(--form-border-color)] bg-bg-panel px-4 py-3 lg:hidden">
        <span className="font-serif text-sm font-bold text-text-primary">Bridgr</span>
        <div className="flex flex-1 justify-center gap-1">
          {STEPS.map((s) => {
            const key = `step${s.number}` as `step${StepNumber}`;
            const state = analysisState[key];
            return (
              <button
                key={s.number}
                onClick={() => setStep(s.number)}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  state === "ready"
                    ? "bg-success-green text-bg-base"
                    : currentStep === s.number
                      ? "bg-amber-gold text-bg-base"
                      : "border border-[var(--form-border-color)] text-text-muted"
                }`}
              >
                {state === "ready" ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.number}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centre Form */}
      <main className="flex flex-1 flex-col overflow-hidden pt-14 lg:pt-0">
        <div className="flex-1 overflow-y-auto px-6 py-8 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-2xl">
            <div className="mb-8">
              <span className="font-mono text-xs text-amber-gold">
                Step {currentStep} of 5
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-text-primary">
                {STEPS[currentStep - 1].title}
              </h2>
            </div>

            {analysisError && (
              <div className="mb-6 rounded-[var(--form-radius)] border border-brand-red/30 bg-brand-red/5 px-4 py-3 text-sm text-text-secondary">
                {analysisError}
                {!isAiMode && " Showing estimated data instead."}
              </div>
            )}

            <StepForm step={currentStep} />
          </div>
        </div>

        {/* Pinned bottom bar */}
        <div className="shrink-0 border-t border-[var(--form-border-color)] bg-bg-panel px-6 py-4">
          <div className="mx-auto flex max-w-2xl items-center justify-between">
            <div className="flex gap-2">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((currentStep - 1) as StepNumber)}
                  className="rounded-[var(--form-radius)] border border-[var(--form-border-color)] px-4 py-2.5 text-sm text-text-secondary hover:bg-bg-card"
                >
                  Back
                </button>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => runAnalysis(currentStep)}
                disabled={isLoading}
                className="flex items-center gap-2 rounded-[var(--form-radius)] bg-amber-gold px-6 py-2.5 text-sm font-semibold text-bg-base transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analysing...
                  </>
                ) : isDone ? (
                  "Re-analyse"
                ) : (
                  "Analyse"
                )}
              </button>

              {isDone && currentStep < 5 && (
                <button
                  type="button"
                  onClick={() => setStep((currentStep + 1) as StepNumber)}
                  className="rounded-[var(--form-radius)] bg-brand-red px-6 py-2.5 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90"
                >
                  Next step
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Right Panel (desktop) */}
      <aside className="hidden w-[420px] shrink-0 overflow-y-auto border-l border-[var(--form-border-color)] bg-bg-panel p-6 xl:block">
        <RightPanel />
        {analysisState.step5 === "ready" && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="mt-6 w-full rounded-[var(--form-radius)] bg-brand-red px-4 py-3 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90"
          >
            Publish Profile &amp; Export Report
          </button>
        )}
      </aside>

      {/* Right Panel (mobile accordion) */}
      <MobileRightPanel />

      <SignUpModal open={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}

function MobileRightPanel() {
  const completedSteps = usePlannerStore((s) =>
    (Object.keys(s.analysisState) as Array<keyof typeof s.analysisState>)
      .filter((k) => s.analysisState[k] === "ready").length
  );

  if (completedSteps === 0) return null;

  return (
    <div className="fixed right-4 bottom-20 z-20 xl:hidden">
      <details className="group">
        <summary className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-amber-gold text-bg-base shadow-lg list-none">
          <span className="text-sm font-bold">{completedSteps}/8</span>
        </summary>
        <div className="absolute right-0 bottom-14 max-h-[70vh] w-[340px] overflow-y-auto rounded-xl border border-[var(--form-border-color)] bg-bg-panel p-4 shadow-2xl">
          <RightPanel />
        </div>
      </details>
    </div>
  );
}
