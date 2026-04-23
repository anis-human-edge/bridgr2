export type StepNumber = 1 | 2 | 3 | 4 | 5;

export type AnalysisState = "pending" | "loading" | "ready";

export interface Step1Data {
  primaryMarket: string;
  productCategory: string;
  salesChannelLinks: string[];
  productDescription: string;
  keyClaims: string;
  retailPrice: number | null;
  currency: string;
  complianceCertifications: string[];
  additionalMarkets: string[];
}

export interface Step2Data {
  ageMin: number;
  ageMax: number;
  primaryGender: string;
  skinConcerns: string[];
  lifestyleInterests: string[];
  priceSensitivity: string;
  primaryPurchaseTrigger: string;
  discoveryChannels: string[];
}

export interface Step3Data {
  productName: string;
  competitors: string[];
  primaryDifferentiation: string;
  pricePositioning: string;
  primaryCompetitiveAdvantage: string;
}

export interface Step4Data {
  channels: string[];
  channelOther: string;
  monthlyBudget: number;
  launchTimeline: string;
  primaryGoal: string;
  targetMonthlyRevenue: number | null;
}

export interface Step5Data {
  knownRisks: string;
  sixMonthObjectives: string;
  coreValueProposition: string;
  creatorCommissionRate: number;
  trialProductAllocation: number | null;
}

export interface StepData {
  step1: Step1Data;
  step2: Step2Data;
  step3: Step3Data;
  step4: Step4Data;
  step5: Step5Data;
}

export interface AnalysisStates {
  step1: AnalysisState;
  step2: AnalysisState;
  step3: AnalysisState;
  step4: AnalysisState;
  step5: AnalysisState;
}

export interface ProductSection {
  category: string;
  subType: string;
  price: string;
  channels: string[];
  regulatoryStatus: string;
  certifications: string[];
}

export interface MarketSizeSection {
  marketValue: string;
  growthRate: string;
  channelCoverage: { channel: string; coverage: number }[];
}

export interface TargetAudienceSection {
  ageRange: string;
  gender: string;
  priceTier: string;
  trigger: string;
  addressablePool: string;
}

export interface BuyingBehaviourSection {
  discoveryChannels: { channel: string; percentage: number }[];
}

export interface CreatorMatchSection {
  poolCount: string;
  avgEngagement: string;
  nicheBreakdown: { niche: string; percentage: number }[];
}

export interface CompetitivePositionSection {
  competitors: { name: string; positioning: string; edge: string }[];
  differentiation: string;
}

export interface LaunchPlanSection {
  budget: string;
  roasEstimate: string;
  channelAllocations: { channel: string; amount: string; roi: string }[];
  timeline: string;
  revenueTarget: string;
}

export interface MarketReadinessSection {
  score: number;
  verdict: string;
  risks: string[];
  opportunities: string[];
  actions: string[];
}

export interface AnalysisData {
  product: ProductSection | null;
  marketSize: MarketSizeSection | null;
  targetAudience: TargetAudienceSection | null;
  buyingBehaviour: BuyingBehaviourSection | null;
  creatorMatch: CreatorMatchSection | null;
  competitivePosition: CompetitivePositionSection | null;
  launchPlan: LaunchPlanSection | null;
  marketReadiness: MarketReadinessSection | null;
}
