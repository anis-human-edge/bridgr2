import type { StepNumber, StepData, CreatorAnalysisData } from "./types";

export function getCreatorDemoData(
  step: StepNumber,
  stepData: StepData
): Partial<CreatorAnalysisData> {
  switch (step) {
    case 1:
      return {
        profileSnapshot: {
          name: stepData.step1.displayName || "Creator",
          location: stepData.step1.location || "United Kingdom",
          language: stepData.step1.primaryLanguage || "English",
          availability: stepData.step1.availabilityHours
            ? `${stepData.step1.availabilityHours} hours/month`
            : "Flexible",
          summary:
            stepData.step1.bio ||
            "A content creator building their presence in the UK wellness space.",
        },
      };
    case 2:
      return {
        platformPresence: {
          platforms: stepData.step2.platforms.length
            ? stepData.step2.platforms.map((p) => ({
                name: p.platform,
                handle: p.handle || "@handle",
                reach: p.followerRange || "Not disclosed",
              }))
            : [
                { name: "TikTok", handle: "@example", reach: "1K - 5K" },
                { name: "Instagram", handle: "@example", reach: "1K - 5K" },
              ],
          totalReach: "2K - 10K estimated",
          strongestPlatform:
            stepData.step2.platforms[0]?.platform ?? "TikTok",
        },
      };
    case 3:
      return {
        nichePositioning: {
          categories: stepData.step3.categories.length
            ? stepData.step3.categories
            : ["Skincare"],
          contentStyles: stepData.step3.contentStyleTags.length
            ? stepData.step3.contentStyleTags
            : ["Reviews", "Tutorials"],
          audienceOverview: `${stepData.step3.audienceAgeMin}-${stepData.step3.audienceAgeMax} age range, ${stepData.step3.audienceGenderMix} audience`,
          positioningStatement:
            "Positioned as an authentic voice in the UK skincare space with a focus on honest reviews.",
        },
      };
    case 4:
      return {
        brandFit: {
          strengths: [
            "Authentic content style",
            "UK-based audience",
            "Consistent posting schedule",
          ],
          idealBrandTypes: [
            "Emerging skincare brands",
            "Clean beauty",
            "Wellness supplements",
          ],
          commissionRange: `${stepData.step4.commissionExpectation}% target`,
          collaborationStyle:
            stepData.step4.contentTypes.length > 0
              ? stepData.step4.contentTypes.join(", ")
              : "Reviews and tutorials",
        },
      };
    case 5:
      return {
        growthOpportunity: {
          opportunities: [
            "Growing demand for authentic skincare reviews",
            "UK wellness market expanding 8% YoY",
            "Brand partnerships increasing for micro-creators",
          ],
          recommendedActions: [
            "Focus on one niche category to build authority",
            "Increase posting frequency to 3x/week",
            "Engage with brand products in the Bridgr pool",
          ],
          sixMonthOutlook:
            stepData.step5.sixMonthGoals ||
            "Build a recognised profile and secure 3+ brand partnerships.",
        },
      };
    default:
      return {};
  }
}
