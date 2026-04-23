import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  StepNumber,
  StepData,
  AnalysisStates,
  AnalysisData,
  AnalysisState,
} from "./types";
import { getDemoData } from "./demo-data";
import { trackPlannerStep } from "@/lib/analytics/events";

interface PlannerStore {
  currentStep: StepNumber;
  stepData: StepData;
  analysisState: AnalysisStates;
  analysisData: AnalysisData;
  analysisError: string | null;
  isAiMode: boolean;
  setStep: (step: StepNumber) => void;
  updateStepData: <K extends keyof StepData>(
    step: K,
    data: Partial<StepData[K]>
  ) => void;
  runAnalysis: (step: StepNumber) => Promise<void>;
}

const initialStepData: StepData = {
  step1: {
    primaryMarket: "",
    productCategory: "",
    salesChannelLinks: [""],
    productDescription: "",
    keyClaims: "",
    retailPrice: null,
    currency: "GBP",
    complianceCertifications: [],
    additionalMarkets: [],
  },
  step2: {
    ageMin: 18,
    ageMax: 65,
    primaryGender: "",
    skinConcerns: [],
    lifestyleInterests: [],
    priceSensitivity: "",
    primaryPurchaseTrigger: "",
    discoveryChannels: [],
  },
  step3: {
    productName: "",
    competitors: [""],
    primaryDifferentiation: "",
    pricePositioning: "",
    primaryCompetitiveAdvantage: "",
  },
  step4: {
    channels: [],
    channelOther: "",
    monthlyBudget: 2000,
    launchTimeline: "",
    primaryGoal: "",
    targetMonthlyRevenue: null,
  },
  step5: {
    knownRisks: "",
    sixMonthObjectives: "",
    coreValueProposition: "",
    creatorCommissionRate: 15,
    trialProductAllocation: null,
  },
};

const initialAnalysisState: AnalysisStates = {
  step1: "pending",
  step2: "pending",
  step3: "pending",
  step4: "pending",
  step5: "pending",
};

const initialAnalysisData: AnalysisData = {
  product: null,
  marketSize: null,
  targetAudience: null,
  buyingBehaviour: null,
  creatorMatch: null,
  competitivePosition: null,
  launchPlan: null,
  marketReadiness: null,
};

export const usePlannerStore = create<PlannerStore>()(
  persist(
    (set, get) => ({
      currentStep: 1,
      stepData: initialStepData,
      analysisState: initialAnalysisState,
      analysisData: initialAnalysisData,
      analysisError: null,
      isAiMode: false,

      setStep: (step) => {
        const prev = get().currentStep;
        set({ currentStep: step });
        if (step > prev) {
          const STEP_NAMES: Record<StepNumber, string> = {
            1: "product_info",
            2: "target_audience",
            3: "competitive",
            4: "channel_strategy",
            5: "launch_plan",
          };
          trackPlannerStep({ step: prev, step_name: STEP_NAMES[prev] });
        }
      },

      updateStepData: (step, data) =>
        set((state) => ({
          stepData: {
            ...state.stepData,
            [step]: { ...state.stepData[step], ...data },
          },
        })),

      runAnalysis: async (step) => {
        const stepKey = `step${step}` as keyof AnalysisStates;
        set((state) => ({
          analysisState: { ...state.analysisState, [stepKey]: "loading" as AnalysisState },
          analysisError: null,
        }));

        try {
          const res = await fetch("/api/planner/analyse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              step,
              stepData: get().stepData,
              accumulatedData: get().analysisData,
            }),
          });

          if (!res.ok) {
            throw new Error(
              res.status === 429
                ? "Rate limit reached. Please wait before analysing again."
                : "Analysis failed. Please try again."
            );
          }

          const json = await res.json();
          set((state) => ({
            analysisState: { ...state.analysisState, [stepKey]: "ready" as AnalysisState },
            analysisData: { ...state.analysisData, ...json.data },
            isAiMode: true,
          }));
        } catch (err) {
          const demo = getDemoData(step, get().stepData);
          set((state) => ({
            analysisState: { ...state.analysisState, [stepKey]: "ready" as AnalysisState },
            analysisData: { ...state.analysisData, ...demo },
            analysisError: err instanceof Error ? err.message : "Analysis failed",
            isAiMode: false,
          }));
        }
      },
    }),
    {
      name: "bridgr.planner.draft",
      partialize: (state) => ({
        currentStep: state.currentStep,
        stepData: state.stepData,
        analysisState: state.analysisState,
        analysisData: state.analysisData,
        isAiMode: state.isAiMode,
      }),
    }
  )
);
