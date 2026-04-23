import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { z } from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const commentSchema = z.object({
  comment_text: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(1000, "Comment must be 1000 characters or fewer"),
});

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: productId } = await context.params;

  const supabase = await createSupabaseServer();

  // Check if product exists
  const { data: product } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .single();

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: comments, error } = await supabase
    .from("product_reactions")
    .select("id, comment_text, created_at, creator_id")
    .eq("product_id", productId)
    .eq("type", "comment")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Could not load comments. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ comments: comments ?? [] });
}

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

  const parsed = commentSchema.safeParse(body);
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

  const { data: comment, error } = await supabase
    .from("product_reactions")
    .insert({
      product_id: productId,
      creator_id: user.id,
      type: "comment",
      comment_text: parsed.data.comment_text,
      identity_opt_in: false,
    })
    .select("id, comment_text, created_at, creator_id")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Could not post comment. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ comment }, { status: 201 });
}
