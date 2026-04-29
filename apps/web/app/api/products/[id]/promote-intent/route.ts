import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { z } from "zod";
import { serverTrack } from "@/lib/analytics/events-server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const promoteSchema = z.object({
  handle: z.string().min(1, "Handle is required").max(100),
  social_link: z.string().url().nullable().optional(),
  niche: z.string().max(200).nullable().optional(),
});

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: productId } = await context.params;

  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Validate input
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = promoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  // Check if product exists
  const { data: product } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .single();

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Store the promote intent with metadata as comment_text (JSON-encoded)
  const metadata = {
    handle: parsed.data.handle,
    social_link: parsed.data.social_link ?? null,
    niche: parsed.data.niche ?? null,
  };

  const { error } = await supabase.from("product_reactions").insert({
    product_id: productId,
    creator_id: user.id,
    type: "promote_intent",
    comment_text: JSON.stringify(metadata),
    identity_opt_in: true,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not record promote intent. Please try again." },
      { status: 500 }
    );
  }

  serverTrack(user.id, "promote_intent_fired", {
    product_id: productId,
    creator_id: user.id,
  });

  return NextResponse.json({ recorded: true }, { status: 201 });
}
