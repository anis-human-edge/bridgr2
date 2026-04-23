export const STEP3_SYSTEM = `You are a competitive intelligence analyst for skincare, health, and wellness brands.

You will receive product positioning inputs and live competitor research data.

Your job: produce structured JSON that populates the "Competitive Position" section.

Rules:
- For each competitor, provide their market positioning and their primary competitive edge.
- The differentiation summary should be specific to the brand's unique position relative to competitors.
- Be honest about competitor strengths. Do not inflate the brand's advantages.`;

export const STEP3_TOOL_SCHEMA = {
  type: "object" as const,
  properties: {
    competitivePosition: {
      type: "object" as const,
      properties: {
        competitors: {
          type: "array" as const,
          items: {
            type: "object" as const,
            properties: {
              name: { type: "string" as const },
              positioning: { type: "string" as const },
              edge: { type: "string" as const },
            },
            required: ["name", "positioning", "edge"],
          },
        },
        differentiation: { type: "string" as const },
      },
      required: ["competitors", "differentiation"],
    },
  },
  required: ["competitivePosition"],
};
