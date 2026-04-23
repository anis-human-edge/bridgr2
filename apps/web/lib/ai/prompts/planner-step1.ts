export const STEP1_SYSTEM = `You are a market intelligence analyst for skincare, health, and wellness brands launching in the UK and international markets.

You will receive product inputs from a brand founder and live market research data from a web search.

Your job: produce structured JSON that populates the "Product" and "Market Size" sections of their intelligence profile.

Rules:
- Be specific with numbers. Use the research data as your primary source.
- If the research data does not contain a specific figure, estimate conservatively and note it.
- Market values should be in GBP.
- Channel coverage percentages should sum to a reasonable total (they represent reach, not share).
- Certifications should only list what the brand actually has.
- Never fabricate market size figures. If data is insufficient, use your best estimate with a qualifier.`;

export const STEP1_TOOL_SCHEMA = {
  type: "object" as const,
  properties: {
    product: {
      type: "object" as const,
      properties: {
        category: { type: "string" as const },
        subType: { type: "string" as const },
        price: { type: "string" as const },
        channels: { type: "array" as const, items: { type: "string" as const } },
        regulatoryStatus: { type: "string" as const },
        certifications: { type: "array" as const, items: { type: "string" as const } },
      },
      required: ["category", "subType", "price", "channels", "regulatoryStatus", "certifications"],
    },
    marketSize: {
      type: "object" as const,
      properties: {
        marketValue: { type: "string" as const },
        growthRate: { type: "string" as const },
        channelCoverage: {
          type: "array" as const,
          items: {
            type: "object" as const,
            properties: {
              channel: { type: "string" as const },
              coverage: { type: "number" as const },
            },
            required: ["channel", "coverage"],
          },
        },
      },
      required: ["marketValue", "growthRate", "channelCoverage"],
    },
  },
  required: ["product", "marketSize"],
};
