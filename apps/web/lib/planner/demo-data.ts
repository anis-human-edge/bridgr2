import type {
  StepNumber,
  StepData,
  AnalysisData,
} from "./types";

export function getDemoData(
  step: StepNumber,
  stepData: StepData
): Partial<AnalysisData> {
  switch (step) {
    case 1:
      return {
        product: {
          category: stepData.step1.productCategory || "Skincare",
          subType: "Serum / Treatment",
          price: stepData.step1.retailPrice
            ? `${stepData.step1.currency === "GBP" ? "£" : "$"}${stepData.step1.retailPrice}`
            : "£35.00",
          channels: stepData.step1.salesChannelLinks.filter(Boolean).length > 0
            ? stepData.step1.salesChannelLinks.filter(Boolean)
            : ["Own website", "Amazon UK"],
          regulatoryStatus: stepData.step1.complianceCertifications.length > 0
            ? "Compliant"
            : "Pending verification",
          certifications: stepData.step1.complianceCertifications.length > 0
            ? stepData.step1.complianceCertifications
            : ["CPSR"],
        },
        marketSize: {
          marketValue: "£1.2B",
          growthRate: "+8.4% YoY",
          channelCoverage: [
            { channel: "Online DTC", coverage: 72 },
            { channel: "Amazon", coverage: 58 },
            { channel: "Retail", coverage: 34 },
            { channel: "TikTok Shop", coverage: 21 },
          ],
        },
      };
    case 2:
      return {
        targetAudience: {
          ageRange: `${stepData.step2.ageMin}-${stepData.step2.ageMax}`,
          gender: stepData.step2.primaryGender || "All genders",
          priceTier: stepData.step2.priceSensitivity || "Mid-range",
          trigger: stepData.step2.primaryPurchaseTrigger || "Social proof",
          addressablePool: "2.4M UK consumers",
        },
        buyingBehaviour: {
          discoveryChannels: stepData.step2.discoveryChannels.length > 0
            ? stepData.step2.discoveryChannels.map((ch, i) => ({
                channel: ch,
                percentage: Math.max(10, 65 - i * 15),
              }))
            : [
                { channel: "TikTok", percentage: 65 },
                { channel: "Instagram", percentage: 52 },
                { channel: "Google Search", percentage: 38 },
                { channel: "Word of mouth", percentage: 24 },
              ],
        },
        creatorMatch: {
          poolCount: "847",
          avgEngagement: "4.2%",
          nicheBreakdown: [
            { niche: "Skincare reviews", percentage: 42 },
            { niche: "Clean beauty", percentage: 28 },
            { niche: "Wellness lifestyle", percentage: 18 },
            { niche: "Health and fitness", percentage: 12 },
          ],
        },
      };
    case 3:
      return {
        competitivePosition: {
          competitors: stepData.step3.competitors.filter(Boolean).length > 0
            ? stepData.step3.competitors.filter(Boolean).map((name) => ({
                name,
                positioning: "Mid-market",
                edge: "Established distribution",
              }))
            : [
                { name: "The Ordinary", positioning: "Budget clinical", edge: "Price leadership" },
                { name: "Paula's Choice", positioning: "Premium clinical", edge: "Authority content" },
                { name: "CeraVe", positioning: "Mass clinical", edge: "Retail distribution" },
              ],
          differentiation: stepData.step3.primaryDifferentiation || "Clean formulation with clinical backing",
        },
      };
    case 4:
      return {
        launchPlan: {
          budget: `£${stepData.step4.monthlyBudget.toLocaleString()}/mo`,
          roasEstimate: "3.2x",
          channelAllocations: stepData.step4.channels.length > 0
            ? stepData.step4.channels.map((ch) => ({
                channel: ch,
                amount: `£${Math.round(stepData.step4.monthlyBudget / stepData.step4.channels.length)}`,
                roi: "Est. 2.8-4.1x",
              }))
            : [
                { channel: "TikTok Shop", amount: "£600", roi: "Est. 3.8x" },
                { channel: "Instagram/Reels", amount: "£500", roi: "Est. 2.4x" },
                { channel: "Creator/Affiliate", amount: "£500", roi: "Est. 4.1x" },
                { channel: "Own Website", amount: "£400", roi: "Est. 2.8x" },
              ],
          timeline: stepData.step4.launchTimeline || "4-6 weeks",
          revenueTarget: stepData.step4.targetMonthlyRevenue
            ? `£${stepData.step4.targetMonthlyRevenue.toLocaleString()}`
            : "£10,000",
        },
      };
    case 5:
      return {
        marketReadiness: {
          score: 74,
          verdict: "Strong position with clear growth path",
          risks: [
            "Competitive pricing pressure in DTC channel",
            "Regulatory timeline for new markets",
          ],
          opportunities: [
            "Under-served creator community in your category",
            "Strong TikTok Shop growth trend for this price point",
          ],
          actions: [
            "Secure CPSR certification before launch",
            "Build initial creator cohort of 10-15 matched creators",
            "Prepare 30-day content calendar for launch week",
          ],
        },
      };
    default:
      return {};
  }
}
