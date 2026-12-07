import { NextRequest, NextResponse } from 'next/server';

// ─── aamarPay Success Callback ────────────────────────────────────────────────
// POST /api/payment/aamarpay/success
// aamarPay posts { mer_txnid, tran_id } here after successful payment.
// Forwards to backend: POST /payments/callback/aamarpay/success/
// Returns: { message, transaction_id, payment_status, purchase_id, cv_document_id, document_status }
// ──────────────────────────────────────────────────────────────────────────────

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

function cleanBase(url: string) {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

export async function POST(req: NextRequest) {
  try {
    // aamarPay may send as form-encoded or JSON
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

    if (!mer_txnid || !tran_id) {
      return NextResponse.json(
        { error: 'mer_txnid and tran_id are required.' },
        { status: 400 }
      );
    }

    const backendRes = await fetch(`${cleanBase(BACKEND_URL)}/payments/callback/aamarpay/success/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ mer_txnid, tran_id }),
    });

    const rawText = await backendRes.text();
    let data: Record<string, unknown> = {};
    try {
      data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    } catch {
      console.error('[aamarPay success] Non-JSON backend response:', backendRes.status, rawText.slice(0, 400));
      const redirectUrl = `/payment/fail?error=${encodeURIComponent(`Payment verification returned an invalid response (${backendRes.status}).`)}`;
      return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
    }

    if (!backendRes.ok) {
      return NextResponse.json(
        { error: data?.error || 'Success callback failed.' },
        { status: backendRes.status }
      );
    }

    // Redirect the user to the Next.js payment success page with key params
    const cv_document_id = data.cv_document_id ?? '';
    const transaction_id = String(data.transaction_id ?? mer_txnid);
    const payment_status = String(data.payment_status ?? 'paid');
    const redirectUrl = `/payment/success?cv_document_id=${cv_document_id}&transaction_id=${encodeURIComponent(transaction_id)}&status=${encodeURIComponent(payment_status)}`;

    return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
  } catch (err: unknown) {
    console.error('[aamarPay success] Error:', err);
    const redirectUrl = `/payment/fail?error=${encodeURIComponent('An unexpected error occurred.')}`;
    return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
  }
}

