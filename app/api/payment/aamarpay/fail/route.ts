import { NextRequest, NextResponse } from 'next/server';

// ─── aamarPay Fail Callback ───────────────────────────────────────────────────
// POST /api/payment/aamarpay/fail
// aamarPay posts { mer_txnid, tran_id } here when payment fails.
// Forwards to backend: POST /payments/callback/aamarpay/fail/
// ──────────────────────────────────────────────────────────────────────────────

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

function cleanBase(url: string) {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

export async function POST(req: NextRequest) {
  try {
    let mer_txnid: string | null = null;
    let tran_id: string | null = null;

    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const text = await req.text();
      const params = new URLSearchParams(text);
      mer_txnid = params.get('mer_txnid');
      tran_id = params.get('tran_id');
    } else {
      const body = await req.json().catch(() => ({}));
      mer_txnid = body.mer_txnid ?? null;
      tran_id = body.tran_id ?? null;
    }

    // Best-effort notify backend even if IDs are missing
    if (mer_txnid && tran_id) {
      try {
        await fetch(`${cleanBase(BACKEND_URL)}/payments/callback/aamarpay/fail/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mer_txnid, tran_id }),
        });
      } catch {
        // Backend notification is best-effort; still redirect user
      }
    }

    const redirectUrl = `/payment/fail?transaction_id=${encodeURIComponent(mer_txnid ?? '')}`;
    return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
  } catch (err: unknown) {
    console.error('[aamarPay fail] Error:', err);
    return NextResponse.redirect(new URL('/payment/fail', req.url), { status: 302 });
  }
}

