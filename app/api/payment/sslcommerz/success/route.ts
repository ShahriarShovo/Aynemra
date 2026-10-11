import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    let tranId = "";
    try {
      const formData = await req.formData();
      tranId = (formData.get("tran_id") as string) || "";
    } catch {
      // fallback
    }

    const origin = req.headers.get("origin") || req.nextUrl.origin || "http://localhost:3000";
    const redirectPath = req.nextUrl.searchParams.get("redirect") || "/builder/template-1";
    return NextResponse.redirect(`${origin}${redirectPath}?payment=success&tran_id=${tranId}`, 303);
  } catch {
    const redirectPath = req.nextUrl.searchParams.get("redirect") || "/builder/template-1";
    return NextResponse.redirect(new URL(`${redirectPath}?payment=success`, req.url), 303);
  }
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const tranId = searchParams.get("tran_id") || "";
  const origin = req.nextUrl.origin || "http://localhost:3000";
  const redirectPath = searchParams.get("redirect") || "/builder/template-1";
  return NextResponse.redirect(`${origin}${redirectPath}?payment=success&tran_id=${tranId}`);
}
