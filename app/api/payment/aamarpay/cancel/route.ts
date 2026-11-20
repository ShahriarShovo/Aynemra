import { NextRequest, NextResponse } from 'next/server';

// ─── aamarPay Cancel Callback ─────────────────────────────────────────────────
// GET /api/payment/aamarpay/cancel?transaction_id=<id>
// aamarPay redirects here when user cancels payment.
// Forwards to backend: GET /payments/callback/aamarpay/cancel/?transaction_id=<id>
// ──────────────────────────────────────────────────────────────────────────────

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

function cleanBase(url: string) {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const transaction_id = searchParams.get('transaction_id') ?? '';

    // Best-effort notify backend
    if (transaction_id) {
      try {
        await fetch(
          `${cleanBase(BACKEND_URL)}/payments/callback/aamarpay/cancel/?transaction_id=${encodeURIComponent(transaction_id)}`
        );
      } catch {
        // Best-effort only
      }
    }

    const redirectUrl = `/payment/cancel?transaction_id=${encodeURIComponent(transaction_id)}`;
    return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
  } catch (err: unknown) {
    console.error('[aamarPay cancel] Error:', err);
    return NextResponse.redirect(new URL('/payment/cancel', req.url), { status: 302 });
  }
}

