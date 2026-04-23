export const AUDIT_SYSTEM_PROMPT = `You are an AI market analyst for Bridgr, a UK skincare/health/wellness product launch platform. Analyse the product data and market research provided and produce a structured audit report.`;

export const AUDIT_TOOL_SCHEMA = {
  type: "object" as const,
  properties: {
    overall_score: {
      type: "number" as const,
      description: "Market readiness score 0-100",
    },
    market_value_gbp_pence: {
      type: "number" as const,
      description: "Estimated addressable market value in pence",
    },
    growth_rate_pct: {
      type: "number" as const,
      description: "Estimated annual growth rate percentage",
    },
    competitor_data: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          name: { type: "string" as const },
          positioning: { type: "string" as const },
          price_pence: { type: "number" as const },
          strength: { type: "string" as const },
          weakness: { type: "string" as const },
        },
        required: ["name", "positioning"],
      },
    },
    keyword_opportunities: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          keyword: { type: "string" as const },
          volume: { type: "string" as const },
          difficulty: { type: "string" as const },
          relevance: { type: "string" as const },
        },
        required: ["keyword"],
      },
    },
    creator_fit_by_subcategory: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          subcategory: { type: "string" as const },
          fit_score: { type: "string" as const },
          rationale: { type: "string" as const },
        },
        required: ["subcategory", "fit_score"],
      },
    },
    recommendations: {
      type: "array" as const,
      items: { type: "string" as const },
      description: "3-5 actionable recommendations for the brand",
    },
  },
  required: [
    "overall_score",
    "growth_rate_pct",
    "competitor_data",
    "keyword_opportunities",
    "creator_fit_by_subcategory",
    "recommendations",
  ],
};

export function buildAuditUserMessage(product: {
  name: string;
  category: string;
  subcategory: string | null;
  retail_price_pence: number;
  description: string | null;
  selling_points: string[] | null;
  certifications: string[] | null;
  target_age_min: number | null;
  target_age_max: number | null;
  target_gender: string | null;
  commission_rate_pct: number;
}): string {
  const price = (product.retail_price_pence / 100).toFixed(2);
  return `Product: ${product.name}
Category: ${product.category}
Subcategory: ${product.subcategory ?? "N/A"}
Price: £${price}
Description: ${product.description ?? "Not provided"}
Selling points: ${product.selling_points?.join("; ") ?? "None"}
Certifications: ${product.certifications?.join(", ") ?? "None"}
Target age: ${product.target_age_min ?? "?"}-${product.target_age_max ?? "?"}
Target gender: ${product.target_gender ?? "All"}
Commission rate: ${product.commission_rate_pct}%

Analyse this product's market position in the UK skincare/health/wellness space. Provide competitor analysis, keyword opportunities, creator fit by subcategory, and actionable recommendations.`;
}
