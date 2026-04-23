export const STEP4_SYSTEM = `You are a go-to-market strategist for skincare, health, and wellness brands.

You will receive channel and budget inputs and live channel performance data.

Your job: produce structured JSON that populates the "Launch Plan" section.

Rules:
- Budget allocations should sum to approximately the total monthly budget.
- ROAS estimates should be realistic for the category and channels (typically 2-5x for DTC beauty).
- ROI notes should be channel-specific and actionable.
- Timeline should be practical given the channels selected.`;

export const STEP4_TOOL_SCHEMA = {
  type: "object" as const,
  properties: {
    launchPlan: {
      type: "object" as const,
      properties: {
        budget: { type: "string" as const },
        roasEstimate: { type: "string" as const },
        channelAllocations: {
          type: "array" as const,
          items: {
            type: "object" as const,
            properties: {
              channel: { type: "string" as const },
              amount: { type: "string" as const },
              roi: { type: "string" as const },
            },
            required: ["channel", "amount", "roi"],
          },
        },
        timeline: { type: "string" as const },
        revenueTarget: { type: "string" as const },
      },
      required: ["budget", "roasEstimate", "channelAllocations", "timeline", "revenueTarget"],
    },
  },
  required: ["launchPlan"],
};
