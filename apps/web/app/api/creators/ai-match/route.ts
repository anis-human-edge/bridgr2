import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import Anthropic from "@anthropic-ai/sdk";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { getUser } from "@/lib/auth/get-user";

const requestSchema = z.object({
  query: z.string().min(1).max(300),
});

export async function POST(request: NextRequest) {
  const auth = await getUser();
  if (!auth || (auth.dbUser.role !== "brand" && auth.dbUser.role !== "manager")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { query } = parsed.data;

  const supabase = await createSupabaseServer();

  const { data: creators } = await supabase
    .from("creators")
    .select("id, display_name, avatar_url, bio, product_categories, sub_niches, content_approaches, content_format, creator_role, audience_profile, location, visibility_level, monthly_availability_hours")
    .eq("application_status", "approved")
    .neq("visibility_level", "private")
    .neq("visibility_level", "selective")
    .limit(50);

  if (!creators || creators.length === 0) {
    return NextResponse.json({ matches: [], message: "No creators available yet." });
  }

  const creatorSummaries = creators.map((c, i) => {
    const audience = c.audience_profile as Record<string, unknown> | null;
    return `[${i}] ${c.display_name} | Categories: ${c.product_categories.join(", ")} | Sub-niches: ${c.sub_niches.join(", ")} | Content: ${c.content_format ?? "various"} (${c.content_approaches.join(", ")}) | Role: ${c.creator_role ?? "not set"} | Location: ${c.location ?? "UK"} | Bio: ${c.bio ?? "No bio"} | Audience: ${JSON.stringify(audience ?? {})}`;
  });

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    system: `You are a creator matching assistant for Bridgr, a UK skincare/health/wellness product launch platform. Given a brand's natural language query and a list of creator profiles, return the top 5 most relevant matches.

For each match, return the creator's index number and a 1-2 sentence "Why this match" rationale explaining why this creator fits the brand's needs.

Respond ONLY with valid JSON in this format:
{"matches": [{"index": 0, "rationale": "..."}]}

If fewer than 5 creators match well, return fewer. Never invent creators not in the list.`,
    messages: [
      {
        role: "user",
        content: `Brand query: "${query}"\n\nAvailable creators:\n${creatorSummaries.join("\n")}`,
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  const text = textBlock && textBlock.type === "text" ? textBlock.text : "{}";

  let aiMatches: { index: number; rationale: string }[] = [];
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      aiMatches = Array.isArray(parsed.matches) ? parsed.matches : [];
    }
  } catch {
    return NextResponse.json({ matches: [], message: "Could not parse AI response." });
  }

  const results = aiMatches
    .filter((m) => typeof m.index === "number" && m.index >= 0 && m.index < creators.length)
    .slice(0, 5)
    .map((m) => {
      const c = creators[m.index];
      return {
        id: c.id,
        displayName: c.display_name,
        avatarUrl: c.avatar_url,
        categories: c.product_categories,
        contentFormat: c.content_format,
        creatorRole: c.creator_role,
        location: c.location,
        rationale: m.rationale,
      };
    });

  return NextResponse.json({ matches: results });
}
