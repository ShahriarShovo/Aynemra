import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin") || req.nextUrl.origin || "http://localhost:3000";
  const redirectPath = req.nextUrl.searchParams.get("redirect") || "/builder/template-1";
  return NextResponse.redirect(`${origin}${redirectPath}?payment=cancelled`, 303);
}

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin || "http://localhost:3000";
  const redirectPath = req.nextUrl.searchParams.get("redirect") || "/builder/template-1";
  return NextResponse.redirect(`${origin}${redirectPath}?payment=cancelled`);
}
