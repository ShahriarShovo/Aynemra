import { NextRequest, NextResponse } from 'next/server';

// ─── UddoktaPay Fail Fallback Route ───────────────────────────────────────────
// GET & POST /api/payment/uddoktapay/fail
// Redirects cleanly to /payment/fail with any gateway reference or error message.
// ──────────────────────────────────────────────────────────────────────────────

async function handleFail(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let transaction_id =
      searchParams.get('transaction_id') ?? searchParams.get('invoice_id') ?? '';
    let error = searchParams.get('error') ?? '';

    if (req.method === 'POST') {
      const contentType = req.headers.get('content-type') || '';
      if (contentType.includes('application/x-www-form-urlencoded')) {
        const text = await req.text();
        const params = new URLSearchParams(text);
        transaction_id = transaction_id || params.get('transaction_id') || params.get('invoice_id') || '';
        error = error || params.get('error') || '';
      } else {
        const body = await req.json().catch(() => ({}));
        if (body && typeof body === 'object') {
          const b = body as Record<string, unknown>;
          transaction_id = transaction_id || String(b.transaction_id ?? b.invoice_id ?? '');
          error = error || String(b.error ?? b.message ?? '');
        }
      }
    }

    const params = new URLSearchParams();
    if (transaction_id) params.set('transaction_id', transaction_id);
    if (error) params.set('error', error);
    const qs = params.toString();

    return NextResponse.redirect(new URL(`/payment/fail${qs ? `?${qs}` : ''}`, req.url), {
      status: 302,
    });
  } catch (err: unknown) {
    console.error('[UddoktaPay fail] Error:', err);
    return NextResponse.redirect(new URL('/payment/fail', req.url), { status: 302 });
  }
}

export async function POST(req: NextRequest) {
  return handleFail(req);
}

export async function GET(req: NextRequest) {
  return handleFail(req);
}

