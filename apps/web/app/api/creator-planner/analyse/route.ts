import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { synthesise } from "@/lib/ai/claude";

const requestSchema = z.object({
  step: z.number().min(1).max(5),
  stepData: z.object({
    step1: z.object({
      displayName: z.string(),
      bio: z.string(),
      location: z.string(),
      primaryLanguage: z.string(),
      availabilityHours: z.number().nullable(),
    }),
    step2: z.object({
      platforms: z.array(
        z.object({
          platform: z.string(),
          handle: z.string(),
          url: z.string(),
          followerRange: z.string(),
          engagementRate: z.string(),
          postingFrequency: z.string(),
        })
      ),
    }),
    step3: z.object({
      categories: z.array(z.string()),
      contentStyleTags: z.array(z.string()),
      audienceAgeMin: z.number(),
      audienceAgeMax: z.number(),
      audienceGenderMix: z.string(),
      topCountries: z.array(z.string()),
    }),
    step4: z.object({
      previousBrands: z.array(z.string()),
      contentTypes: z.array(z.string()),
      commissionExpectation: z.number(),
    }),
    step5: z.object({
      featuredUrls: z.array(z.string()),
      sixMonthGoals: z.string(),
      platformNeeds: z.string(),
    }),
  }),
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 3600000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count++;
  return true;
}

const STEP_CONFIGS: Record<
  number,
  {
    system: string;
    toolSchema: Record<string, unknown>;
    buildPrompt: (data: z.infer<typeof requestSchema>["stepData"]) => string;
  }
> = {
  1: {
    system:
      "You are an AI assistant helping creators build their profile on Bridgr, a UK skincare/health/wellness product launch platform. Analyse the creator's identity information and provide a profile snapshot.",
    toolSchema: {
      type: "object" as const,
      properties: {
        profileSnapshot: {
          type: "object" as const,
          properties: {
            name: { type: "string" as const },
            location: { type: "string" as const },
            language: { type: "string" as const },
            availability: { type: "string" as const },
            summary: { type: "string" as const },
          },
          required: ["name", "location", "language", "availability", "summary"],
        },
      },
      required: ["profileSnapshot"],
    },
    buildPrompt: (d) =>
      `Creator identity: Name="${d.step1.displayName}", Bio="${d.step1.bio}", Location="${d.step1.location}", Language="${d.step1.primaryLanguage}", Availability=${d.step1.availabilityHours ?? "flexible"} hours/month. Provide a profile snapshot with a 1-2 sentence summary of their positioning potential.`,
  },
  2: {
    system:
      "Analyse the creator's platform presence across social media. Identify their strongest platform and estimate total reach from follower ranges.",
    toolSchema: {
      type: "object" as const,
      properties: {
        platformPresence: {
          type: "object" as const,
          properties: {
            platforms: {
              type: "array" as const,
              items: {
                type: "object" as const,
                properties: {
                  name: { type: "string" as const },
                  handle: { type: "string" as const },
                  reach: { type: "string" as const },
                },
                required: ["name", "handle", "reach"],
              },
            },
            totalReach: { type: "string" as const },
            strongestPlatform: { type: "string" as const },
          },
          required: ["platforms", "totalReach", "strongestPlatform"],
        },
      },
      required: ["platformPresence"],
    },
    buildPrompt: (d) =>
      `Creator platforms: ${JSON.stringify(d.step2.platforms)}. Summarise their platform presence, estimate total reach from the follower ranges, and identify which platform is strongest.`,
  },
  3: {
    system:
      "Analyse the creator's niche positioning based on their categories, content style, and audience demographics. Provide a positioning statement.",
    toolSchema: {
      type: "object" as const,
      properties: {
        nichePositioning: {
          type: "object" as const,
          properties: {
            categories: { type: "array" as const, items: { type: "string" as const } },
            contentStyles: { type: "array" as const, items: { type: "string" as const } },
            audienceOverview: { type: "string" as const },
            positioningStatement: { type: "string" as const },
          },
          required: ["categories", "contentStyles", "audienceOverview", "positioningStatement"],
        },
      },
      required: ["nichePositioning"],
    },
    buildPrompt: (d) =>
      `Categories: ${d.step3.categories.join(", ")}. Content styles: ${d.step3.contentStyleTags.join(", ")}. Audience: age ${d.step3.audienceAgeMin}-${d.step3.audienceAgeMax}, ${d.step3.audienceGenderMix}, top countries: ${d.step3.topCountries.join(", ")}. Write a positioning statement for this creator in the UK skincare/wellness space.`,
  },
  4: {
    system:
      "Assess the creator's brand fit potential. Identify their strengths for brand partnerships, ideal brand types, and collaboration style.",
    toolSchema: {
      type: "object" as const,
      properties: {
        brandFit: {
          type: "object" as const,
          properties: {
            strengths: { type: "array" as const, items: { type: "string" as const } },
            idealBrandTypes: { type: "array" as const, items: { type: "string" as const } },
            commissionRange: { type: "string" as const },
            collaborationStyle: { type: "string" as const },
          },
          required: ["strengths", "idealBrandTypes", "commissionRange", "collaborationStyle"],
        },
      },
      required: ["brandFit"],
    },
    buildPrompt: (d) =>
      `Previous brands: ${d.step4.previousBrands.join(", ") || "none yet"}. Content types: ${d.step4.contentTypes.join(", ")}. Commission expectation: ${d.step4.commissionExpectation}%. Categories: ${d.step3.categories.join(", ")}. Assess their brand fit, list 3 strengths, 3 ideal brand types, and describe their collaboration style.`,
  },
  5: {
    system:
      "Identify growth opportunities for this creator based on their profile, goals, and current market trends in UK skincare/health/wellness. Be specific and actionable.",
    toolSchema: {
      type: "object" as const,
      properties: {
        growthOpportunity: {
          type: "object" as const,
          properties: {
            opportunities: { type: "array" as const, items: { type: "string" as const } },
            recommendedActions: { type: "array" as const, items: { type: "string" as const } },
            sixMonthOutlook: { type: "string" as const },
          },
          required: ["opportunities", "recommendedActions", "sixMonthOutlook"],
        },
      },
      required: ["growthOpportunity"],
    },
    buildPrompt: (d) =>
      `Goals: "${d.step5.sixMonthGoals}". Platform needs: "${d.step5.platformNeeds}". Featured URLs: ${d.step5.featuredUrls.length}. Categories: ${d.step3.categories.join(", ")}. Content types: ${d.step4.contentTypes.join(", ")}. Identify 3 growth opportunities, 3 recommended actions, and write a 1-2 sentence six-month outlook.`,
  },
};

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit reached. Try again later." },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { step, stepData } = parsed.data;
  const config = STEP_CONFIGS[step];
  if (!config) {
    return NextResponse.json({ error: "Invalid step" }, { status: 400 });
  }

  try {
    const result = await synthesise(
      config.system,
      config.buildPrompt(stepData),
      config.toolSchema
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Analysis failed" },
      { status: 500 }
    );
  }
}
