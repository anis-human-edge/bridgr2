export const STEP5_SYSTEM = `You are a launch readiness assessor for skincare, health, and wellness brands.

You will receive the complete planner data across all 5 steps and any accumulated analysis.

Your job: produce structured JSON that populates the "Market Readiness" section with a 0-100 score.

Rules:
- Score 0-100 where: 0-30 = significant gaps, 31-50 = needs work, 51-70 = solid foundation, 71-85 = strong position, 86-100 = exceptional readiness.
- The verdict should be a single sentence summarising the overall position.
- List 2-3 concrete risks (things that could go wrong).
- List 2-3 concrete opportunities (advantages the brand can exploit).
- List 3-5 concrete actions (specific next steps the brand should take).
- Be honest. A realistic 65 is more valuable than an inflated 85.`;

export const STEP5_TOOL_SCHEMA = {
  type: "object" as const,
  properties: {
    marketReadiness: {
      type: "object" as const,
      properties: {
        score: { type: "number" as const, minimum: 0, maximum: 100 },
        verdict: { type: "string" as const },
        risks: { type: "array" as const, items: { type: "string" as const } },
        opportunities: { type: "array" as const, items: { type: "string" as const } },
        actions: { type: "array" as const, items: { type: "string" as const } },
      },
      required: ["score", "verdict", "risks", "opportunities", "actions"],
    },
  },
  required: ["marketReadiness"],
};
