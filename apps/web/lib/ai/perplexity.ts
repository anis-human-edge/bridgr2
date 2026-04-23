import "server-only";

const PERPLEXITY_API_URL = "https://api.perplexity.ai/chat/completions";

interface PerplexityResponse {
  choices: { message: { content: string } }[];
}

async function query(prompt: string): Promise<string> {
  const res = await fetch(PERPLEXITY_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "sonar",
      messages: [
        {
          role: "system",
          content:
            "You are a market research assistant. Return concise, factual data with numbers and sources. Focus on the UK market unless stated otherwise.",
        },
        { role: "user", content: prompt },
      ],
      max_tokens: 2048,
    }),
  });

  if (!res.ok) {
    throw new Error(`Perplexity API error: ${res.status}`);
  }

  const data: PerplexityResponse = await res.json();
  return data.choices[0]?.message?.content ?? "";
}

export async function fetchMarketSize(
  category: string,
  market: string
): Promise<string> {
  return query(
    `What is the current market size and growth rate for ${category} products in ${market}? Include the total market value in GBP, year-over-year growth percentage, and the main sales channels with their approximate market share percentages.`
  );
}

export async function fetchCompetitorData(
  competitors: string[],
  category: string
): Promise<string> {
  const names = competitors.join(", ");
  return query(
    `Analyse these ${category} brands/products: ${names}. For each, describe their market positioning (budget/mid/premium/luxury), their primary competitive advantage, and estimated UK market share or presence. Also identify any gaps in the competitive landscape.`
  );
}

export async function fetchAudienceInsights(
  category: string,
  ageRange: string,
  gender: string,
  market: string
): Promise<string> {
  return query(
    `What are the buying behaviours and discovery channels for ${gender} consumers aged ${ageRange} buying ${category} products in ${market}? Include: primary discovery channels with approximate percentages, average purchase frequency, key purchase triggers, and estimated addressable audience size.`
  );
}

export async function fetchCreatorLandscape(
  category: string,
  market: string
): Promise<string> {
  return query(
    `What is the current creator/influencer landscape for ${category} in ${market}? Include: estimated number of active creators, average engagement rates, dominant content niches and their approximate share, and key platforms where creators in this category are most active.`
  );
}

export async function fetchChannelROI(
  channels: string[],
  category: string,
  budget: number
): Promise<string> {
  return query(
    `For a ${category} brand with a monthly marketing budget of £${budget}, what are typical ROAS figures for these channels: ${channels.join(", ")}? Suggest an optimal budget allocation across these channels with estimated returns.`
  );
}
