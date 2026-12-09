import { NextRequest, NextResponse } from 'next/server';

// ─── UddoktaPay Cancel Callback ───────────────────────────────────────────────
// GET /api/payment/uddoktapay/cancel?transaction_id=<id>
// Forwards cancellation to backend: GET /payments/callback/uddoktapay/cancel/?transaction_id=<id>
// ──────────────────────────────────────────────────────────────────────────────

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

function cleanBase(url: string) {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const transaction_id =
      searchParams.get('transaction_id') ?? searchParams.get('invoice_id') ?? '';

    if (transaction_id) {
      try {
        await fetch(
          `${cleanBase(BACKEND_URL)}/payments/callback/uddoktapay/cancel/?transaction_id=${encodeURIComponent(transaction_id)}`,
          { headers: { Accept: 'application/json' } }
        );
      } catch {
        // Best-effort backend notification
      }
    }

    const redirectUrl = `/payment/cancel?transaction_id=${encodeURIComponent(transaction_id)}`;
    return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
  } catch (err: unknown) {
    console.error('[UddoktaPay cancel] Error:', err);
    return NextResponse.redirect(new URL('/payment/cancel', req.url), { status: 302 });
  }
}

