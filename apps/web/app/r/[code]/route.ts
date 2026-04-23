import { NextRequest, NextResponse } from "next/server";
import { createSupabaseService } from "@/lib/db/supabase-service";
import { createHash } from "crypto";

function hashValue(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 16);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const supabase = createSupabaseService();

  const { data: link } = await supabase
    .from("affiliate_links")
    .select("id, deal_id, target_url, active")
    .eq("short_code", code)
    .single();

  if (!link || !link.active) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const ua = request.headers.get("user-agent") ?? "unknown";
  const cookieId = request.cookies.get("bridgr_aff")?.value ?? crypto.randomUUID();

  await supabase.from("affiliate_events").insert({
    affiliate_link_id: link.id,
    deal_id: link.deal_id,
    type: "click",
    ip_hash: hashValue(ip),
    user_agent_hash: hashValue(ua),
    cookie_id: cookieId,
  });

  const targetUrl = new URL(link.target_url);
  targetUrl.searchParams.set("utm_source", "bridgr");
  targetUrl.searchParams.set("utm_medium", "affiliate");
  targetUrl.searchParams.set("utm_campaign", code);

  const response = NextResponse.redirect(targetUrl.toString(), 302);

  response.cookies.set("bridgr_aff", cookieId, {
    maxAge: 90 * 24 * 60 * 60,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
  });

  return response;
}
