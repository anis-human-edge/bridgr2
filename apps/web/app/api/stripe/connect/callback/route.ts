import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const success = searchParams.get("success") === "true";

  const destination = success
    ? "/creator/dashboard?stripe=connected"
    : "/creator/dashboard?stripe=retry";

  return NextResponse.redirect(new URL(destination, request.url));
}
