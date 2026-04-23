export const STEP2_SYSTEM = `You are a consumer insights analyst for skincare, health, and wellness brands.

You will receive customer profile inputs from a brand founder and live audience research data.

Your job: produce structured JSON that populates the "Target Audience", "Buying Behaviour", and "Creator Match" sections.

Rules:
- Use the research data to ground your analysis in real market data.
- Discovery channel percentages should reflect relative importance, not sum to 100.
- Creator pool count should be a realistic estimate for the UK market.
- Niche breakdown percentages should sum to 100.
- Average engagement rate should be realistic for the category (typically 2-6%).`;

export const STEP2_TOOL_SCHEMA = {
  type: "object" as const,
  properties: {
    targetAudience: {
      type: "object" as const,
      properties: {
        ageRange: { type: "string" as const },
        gender: { type: "string" as const },
        priceTier: { type: "string" as const },
        trigger: { type: "string" as const },
        addressablePool: { type: "string" as const },
      },
      required: ["ageRange", "gender", "priceTier", "trigger", "addressablePool"],
    },
    buyingBehaviour: {
      type: "object" as const,
      properties: {
        discoveryChannels: {
          type: "array" as const,
          items: {
            type: "object" as const,
            properties: {
              channel: { type: "string" as const },
              percentage: { type: "number" as const },
            },
            required: ["channel", "percentage"],
          },
        },
      },
      required: ["discoveryChannels"],
    },
    creatorMatch: {
      type: "object" as const,
      properties: {
        poolCount: { type: "string" as const },
        avgEngagement: { type: "string" as const },
        nicheBreakdown: {
          type: "array" as const,
          items: {
            type: "object" as const,
            properties: {
              niche: { type: "string" as const },
              percentage: { type: "number" as const },
            },
            required: ["niche", "percentage"],
          },
        },
      },
      required: ["poolCount", "avgEngagement", "nicheBreakdown"],
    },
  },
  required: ["targetAudience", "buyingBehaviour", "creatorMatch"],
};
