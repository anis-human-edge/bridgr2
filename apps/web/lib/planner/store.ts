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

interface PlannerStore {
  currentStep: StepNumber;
  stepData: StepData;
  analysisState: AnalysisStates;
  analysisData: AnalysisData;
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

      setStep: (step) => set({ currentStep: step }),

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
        }));

        await new Promise((r) => setTimeout(r, 1600));

        const demo = getDemoData(step, get().stepData);
        set((state) => ({
          analysisState: { ...state.analysisState, [stepKey]: "ready" as AnalysisState },
          analysisData: { ...state.analysisData, ...demo },
        }));
      },
    }),
    {
      name: "bridgr.planner.draft",
      partialize: (state) => ({
        currentStep: state.currentStep,
        stepData: state.stepData,
        analysisState: state.analysisState,
        analysisData: state.analysisData,
      }),
    }
  )
);
