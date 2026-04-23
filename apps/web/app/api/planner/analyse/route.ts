import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { synthesise } from "@/lib/ai/claude";
import {
  fetchMarketSize,
  fetchCompetitorData,
  fetchAudienceInsights,
  fetchCreatorLandscape,
  fetchChannelROI,
} from "@/lib/ai/perplexity";
import { hashKey, getCached, setCache } from "@/lib/ai/cache";
import { STEP1_SYSTEM, STEP1_TOOL_SCHEMA } from "@/lib/ai/prompts/planner-step1";
import { STEP2_SYSTEM, STEP2_TOOL_SCHEMA } from "@/lib/ai/prompts/planner-step2";
import { STEP3_SYSTEM, STEP3_TOOL_SCHEMA } from "@/lib/ai/prompts/planner-step3";
import { STEP4_SYSTEM, STEP4_TOOL_SCHEMA } from "@/lib/ai/prompts/planner-step4";
import { STEP5_SYSTEM, STEP5_TOOL_SCHEMA } from "@/lib/ai/prompts/planner-step5";
import type { StepData, AnalysisData } from "@/lib/planner/types";

const requestSchema = z.object({
  step: z.number().int().min(1).max(5),
  stepData: z.record(z.string(), z.unknown()),
  accumulatedData: z.record(z.string(), z.unknown()).optional(),
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 3600000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count++;
  return true;
}

async function analyseStep1(stepData: StepData["step1"]): Promise<Partial<AnalysisData>> {
  let researchData = "";
  let perplexityAvailable = true;

  try {
    const results = await Promise.all([
      fetchMarketSize(
        stepData.productCategory || "Skincare",
        stepData.primaryMarket || "United Kingdom"
      ),
    ]);
    researchData = results.join("\n\n");
  } catch {
    perplexityAvailable = false;
  }

  const userMsg = `Product inputs:
- Category: ${stepData.productCategory || "Not specified"}
- Market: ${stepData.primaryMarket || "United Kingdom"}
- Price: ${stepData.retailPrice ? `${stepData.currency} ${stepData.retailPrice}` : "Not set"}
- Channels: ${stepData.salesChannelLinks.filter(Boolean).join(", ") || "None specified"}
- Description: ${stepData.productDescription || "Not provided"}
- Claims: ${stepData.keyClaims || "Not provided"}
- Certifications: ${stepData.complianceCertifications.join(", ") || "None"}

${perplexityAvailable ? `Live research data:\n${researchData}` : "Note: Live market data is temporarily unavailable. Provide your best estimates based on your training data, noting that these are estimates."}`;

  const result = await synthesise<{ product: AnalysisData["product"]; marketSize: AnalysisData["marketSize"] }>(
    STEP1_SYSTEM,
    userMsg,
    STEP1_TOOL_SCHEMA
  );

  return { product: result.product, marketSize: result.marketSize };
}

async function analyseStep2(stepData: StepData["step2"], step1: StepData["step1"]): Promise<Partial<AnalysisData>> {
  let researchData = "";
  let perplexityAvailable = true;

  try {
    const results = await Promise.all([
      fetchAudienceInsights(
        step1.productCategory || "Skincare",
        `${stepData.ageMin}-${stepData.ageMax}`,
        stepData.primaryGender || "All",
        step1.primaryMarket || "United Kingdom"
      ),
      fetchCreatorLandscape(
        step1.productCategory || "Skincare",
        step1.primaryMarket || "United Kingdom"
      ),
    ]);
    researchData = results.join("\n\n");
  } catch {
    perplexityAvailable = false;
  }

  const userMsg = `Customer profile inputs:
- Age: ${stepData.ageMin}-${stepData.ageMax}
- Gender: ${stepData.primaryGender || "All"}
- Skin concerns: ${stepData.skinConcerns.join(", ") || "None specified"}
- Lifestyle interests: ${stepData.lifestyleInterests.join(", ") || "None specified"}
- Price sensitivity: ${stepData.priceSensitivity || "Not specified"}
- Purchase trigger: ${stepData.primaryPurchaseTrigger || "Not specified"}
- Discovery channels: ${stepData.discoveryChannels.join(", ") || "None specified"}
- Product category: ${step1.productCategory || "Skincare"}

${perplexityAvailable ? `Live research data:\n${researchData}` : "Note: Live market data temporarily unavailable. Provide estimates."}`;

  const result = await synthesise<{
    targetAudience: AnalysisData["targetAudience"];
    buyingBehaviour: AnalysisData["buyingBehaviour"];
    creatorMatch: AnalysisData["creatorMatch"];
  }>(STEP2_SYSTEM, userMsg, STEP2_TOOL_SCHEMA);

  return {
    targetAudience: result.targetAudience,
    buyingBehaviour: result.buyingBehaviour,
    creatorMatch: result.creatorMatch,
  };
}

async function analyseStep3(stepData: StepData["step3"], step1: StepData["step1"]): Promise<Partial<AnalysisData>> {
  let researchData = "";
  let perplexityAvailable = true;

  try {
    const competitors = stepData.competitors.filter(Boolean);
    if (competitors.length > 0) {
      researchData = await fetchCompetitorData(
        competitors,
        step1.productCategory || "Skincare"
      );
    }
  } catch {
    perplexityAvailable = false;
  }

  const userMsg = `Competitive inputs:
- Product name: ${stepData.productName || "Not named yet"}
- Competitors: ${stepData.competitors.filter(Boolean).join(", ") || "None specified"}
- Differentiation: ${stepData.primaryDifferentiation || "Not specified"}
- Price positioning: ${stepData.pricePositioning || "Not specified"}
- Competitive advantage: ${stepData.primaryCompetitiveAdvantage || "Not specified"}

${perplexityAvailable && researchData ? `Live competitor data:\n${researchData}` : "Note: Live competitor data unavailable. Analyse based on general market knowledge."}`;

  const result = await synthesise<{ competitivePosition: AnalysisData["competitivePosition"] }>(
    STEP3_SYSTEM,
    userMsg,
    STEP3_TOOL_SCHEMA
  );

  return { competitivePosition: result.competitivePosition };
}

async function analyseStep4(stepData: StepData["step4"], step1: StepData["step1"]): Promise<Partial<AnalysisData>> {
  let researchData = "";
  let perplexityAvailable = true;

  try {
    if (stepData.channels.length > 0) {
      researchData = await fetchChannelROI(
        stepData.channels,
        step1.productCategory || "Skincare",
        stepData.monthlyBudget
      );
    }
  } catch {
    perplexityAvailable = false;
  }

  const userMsg = `Go-to-market inputs:
- Channels: ${stepData.channels.join(", ") || "None selected"}
- Monthly budget: £${stepData.monthlyBudget.toLocaleString()}
- Timeline: ${stepData.launchTimeline || "Not specified"}
- Primary goal: ${stepData.primaryGoal || "Not specified"}
- Target revenue: ${stepData.targetMonthlyRevenue ? `£${stepData.targetMonthlyRevenue.toLocaleString()}` : "Not set"}

${perplexityAvailable && researchData ? `Live channel data:\n${researchData}` : "Note: Live channel data unavailable. Use typical benchmarks."}`;

  const result = await synthesise<{ launchPlan: AnalysisData["launchPlan"] }>(
    STEP4_SYSTEM,
    userMsg,
    STEP4_TOOL_SCHEMA
  );

  return { launchPlan: result.launchPlan };
}

async function analyseStep5(
  stepData: StepData["step5"],
  allStepData: StepData,
  accumulatedData: Partial<AnalysisData>
): Promise<Partial<AnalysisData>> {
  const userMsg = `Complete planner data:

Step 1 (Market):
- Category: ${allStepData.step1.productCategory}, Market: ${allStepData.step1.primaryMarket}
- Price: ${allStepData.step1.retailPrice ?? "Not set"}
- Certifications: ${allStepData.step1.complianceCertifications.join(", ") || "None"}

Step 2 (Audience):
- Age: ${allStepData.step2.ageMin}-${allStepData.step2.ageMax}, Gender: ${allStepData.step2.primaryGender}

Step 3 (Competition):
- Product: ${allStepData.step3.productName}, Advantage: ${allStepData.step3.primaryCompetitiveAdvantage}

Step 4 (Channels):
- Budget: £${allStepData.step4.monthlyBudget}, Channels: ${allStepData.step4.channels.join(", ")}

Step 5 (Readiness):
- Risks: ${stepData.knownRisks || "None identified"}
- Objectives: ${stepData.sixMonthObjectives || "Not specified"}
- Value prop: ${stepData.coreValueProposition || "Not specified"}
- Commission rate: ${stepData.creatorCommissionRate}%
- Trial units: ${stepData.trialProductAllocation ?? "Not specified"}

Prior analysis summary:
- Market value: ${accumulatedData.marketSize?.marketValue ?? "N/A"}
- Creator pool: ${accumulatedData.creatorMatch?.poolCount ?? "N/A"}
- ROAS estimate: ${accumulatedData.launchPlan?.roasEstimate ?? "N/A"}`;

  const result = await synthesise<{ marketReadiness: AnalysisData["marketReadiness"] }>(
    STEP5_SYSTEM,
    userMsg,
    STEP5_TOOL_SCHEMA
  );

  return { marketReadiness: result.marketReadiness };
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Maximum 10 analyses per hour." },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { step, stepData: rawStepData, accumulatedData: rawAccData } = parsed.data;
  const allStepData = rawStepData as unknown as StepData;

  const cacheKey = hashKey({ step, stepData: rawStepData });
  const cached = await getCached<Partial<AnalysisData>>(cacheKey);
  if (cached) {
    return NextResponse.json({ data: cached, cached: true });
  }

  try {
    let result: Partial<AnalysisData>;

    switch (step) {
      case 1:
        result = await analyseStep1(allStepData.step1);
        break;
      case 2:
        result = await analyseStep2(allStepData.step2, allStepData.step1);
        break;
      case 3:
        result = await analyseStep3(allStepData.step3, allStepData.step1);
        break;
      case 4:
        result = await analyseStep4(allStepData.step4, allStepData.step1);
        break;
      case 5:
        result = await analyseStep5(
          allStepData.step5,
          allStepData,
          (rawAccData ?? {}) as Partial<AnalysisData>
        );
        break;
      default:
        return NextResponse.json({ error: "Invalid step" }, { status: 400 });
    }

    await setCache(cacheKey, result).catch(() => {});

    return NextResponse.json({ data: result, cached: false });
  } catch (err) {
    console.error(`[SPEC-007] Analysis failed for step ${step}:`, err);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
