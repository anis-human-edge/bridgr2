import { NextRequest } from "next/server";
import { z } from "zod/v4";
import Anthropic from "@anthropic-ai/sdk";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { buildProductChatbotPrompt } from "@/lib/ai/prompts/product-chatbot";

const requestSchema = z.object({
  question: z.string().min(1).max(500),
  conversationHistory: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ).max(40),
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 3600000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count++;
  return true;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: productId } = await params;
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  const rateLimitKey = `${ip}:${productId}`;

  if (!checkRateLimit(rateLimitKey)) {
    return new Response(
      JSON.stringify({ error: "Message limit reached for this product. Try again later." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  const body = await request.json();
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: "Invalid request" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { question, conversationHistory } = parsed.data;

  const supabase = await createSupabaseServer();
  const { data: product } = await supabase
    .from("products")
    .select("name, tagline, description, selling_points, category, retail_price_pence, commission_rate_pct, certifications, buy_link, channel_links, target_age_min, target_age_max, target_gender")
    .eq("id", productId)
    .single();

  if (!product) {
    return new Response(
      JSON.stringify({ error: "Product not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  const systemPrompt = buildProductChatbotPrompt(product);

  const messages: Anthropic.MessageParam[] = [
    ...conversationHistory.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: question },
  ];

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

  const stream = await client.messages.stream({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 512,
    system: systemPrompt,
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(event.delta.text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
