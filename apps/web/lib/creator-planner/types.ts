export type StepNumber = 1 | 2 | 3 | 4 | 5;

export type AnalysisState = "pending" | "loading" | "ready";

export interface Step1Data {
  displayName: string;
  bio: string;
  location: string;
  primaryLanguage: string;
  availabilityHours: number | null;
}

export interface PlatformEntry {
  platform: string;
  handle: string;
  url: string;
  followerRange: string;
  engagementRate: string;
  postingFrequency: string;
}

export interface Step2Data {
  platforms: PlatformEntry[];
}

export interface Step3Data {
  categories: string[];
  contentStyleTags: string[];
  audienceAgeMin: number;
  audienceAgeMax: number;
  audienceGenderMix: string;
  topCountries: string[];
}

export interface Step4Data {
  previousBrands: string[];
  contentTypes: string[];
  commissionExpectation: number;
}

export interface Step5Data {
  featuredUrls: string[];
  sixMonthGoals: string;
  platformNeeds: string;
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

export interface ProfileSnapshotSection {
  name: string;
  location: string;
  language: string;
  availability: string;
  summary: string;
}

export interface PlatformPresenceSection {
  platforms: { name: string; handle: string; reach: string }[];
  totalReach: string;
  strongestPlatform: string;
}

export interface NichePositioningSection {
  categories: string[];
  contentStyles: string[];
  audienceOverview: string;
  positioningStatement: string;
}

export interface BrandFitSection {
  strengths: string[];
  idealBrandTypes: string[];
  commissionRange: string;
  collaborationStyle: string;
}

export interface GrowthOpportunitySection {
  opportunities: string[];
  recommendedActions: string[];
  sixMonthOutlook: string;
}

export interface CreatorAnalysisData {
  profileSnapshot: ProfileSnapshotSection | null;
  platformPresence: PlatformPresenceSection | null;
  nichePositioning: NichePositioningSection | null;
  brandFit: BrandFitSection | null;
  growthOpportunity: GrowthOpportunitySection | null;
}
