import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  StepNumber,
  StepData,
  AnalysisStates,
  CreatorAnalysisData,
} from "./types";
import { getCreatorDemoData } from "./demo-data";

interface CreatorPlannerStore {
  currentStep: StepNumber;
  stepData: StepData;
  analysisState: AnalysisStates;
  analysisData: CreatorAnalysisData;
  analysisError: string | null;
  isAiMode: boolean;

  setStep: (step: StepNumber) => void;
  updateStepData: <K extends keyof StepData>(
    step: K,
    data: Partial<StepData[K]>
  ) => void;
  runAnalysis: (step: StepNumber) => Promise<void>;
  reset: () => void;
}

const INITIAL_STEP_DATA: StepData = {
  step1: {
    displayName: "",
    bio: "",
    location: "",
    primaryLanguage: "English",
    availabilityHours: null,
  },
  step2: {
    platforms: [],
  },
  step3: {
    categories: [],
    contentStyleTags: [],
    audienceAgeMin: 18,
    audienceAgeMax: 44,
    audienceGenderMix: "mixed",
    topCountries: [],
  },
  step4: {
    previousBrands: [],
    contentTypes: [],
    commissionExpectation: 15,
  },
  step5: {
    featuredUrls: [],
    sixMonthGoals: "",
    platformNeeds: "",
  },
};

const INITIAL_ANALYSIS: CreatorAnalysisData = {
  profileSnapshot: null,
  platformPresence: null,
  nichePositioning: null,
  brandFit: null,
  growthOpportunity: null,
};

export const useCreatorPlannerStore = create<CreatorPlannerStore>()(
  persist(
    (set, get) => ({
      currentStep: 1,
      stepData: INITIAL_STEP_DATA,
      analysisState: {
        step1: "pending",
        step2: "pending",
        step3: "pending",
        step4: "pending",
        step5: "pending",
      },
      analysisData: INITIAL_ANALYSIS,
      analysisError: null,
      isAiMode: false,

      setStep: (step) => set({ currentStep: step }),

      updateStepData: (step, data) =>
        set((s) => ({
          stepData: {
            ...s.stepData,
            [step]: { ...s.stepData[step], ...data },
          },
        })),

      runAnalysis: async (step) => {
        set((s) => ({
          analysisState: { ...s.analysisState, [`step${step}`]: "loading" },
          analysisError: null,
        }));

        try {
          const { stepData } = get();
          const res = await fetch("/api/creator-planner/analyse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ step, stepData }),
          });

          if (!res.ok) throw new Error("Analysis failed");

          const data = await res.json();
          set((s) => ({
            analysisData: { ...s.analysisData, ...data },
            analysisState: { ...s.analysisState, [`step${step}`]: "ready" },
            isAiMode: true,
          }));
        } catch {
          const demo = getCreatorDemoData(step, get().stepData);
          set((s) => ({
            analysisData: { ...s.analysisData, ...demo },
            analysisState: { ...s.analysisState, [`step${step}`]: "ready" },
            analysisError:
              "AI analysis unavailable. Showing sample data instead.",
            isAiMode: false,
          }));
        }
      },

      reset: () =>
        set({
          currentStep: 1,
          stepData: INITIAL_STEP_DATA,
          analysisState: {
            step1: "pending",
            step2: "pending",
            step3: "pending",
            step4: "pending",
            step5: "pending",
          },
          analysisData: INITIAL_ANALYSIS,
          analysisError: null,
          isAiMode: false,
        }),
    }),
    {
      name: "bridgr.creator-planner.draft",
      partialize: (s) => ({
        currentStep: s.currentStep,
        stepData: s.stepData,
        analysisState: s.analysisState,
        analysisData: s.analysisData,
        isAiMode: s.isAiMode,
      }),
    }
  )
);
