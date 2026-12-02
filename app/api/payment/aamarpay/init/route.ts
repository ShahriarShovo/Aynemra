import { NextRequest, NextResponse } from 'next/server';

// ─── aamarPay Payment Initiation ─────────────────────────────────────────────
// POST /api/payment/aamarpay/init
// Body: { template_id: number }
// Calls backend: POST /payments/initiate/
// Returns: { payment_url, transaction_id, payment_id, amount, currency, status }
// ──────────────────────────────────────────────────────────────────────────────

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

function cleanBase(url: string) {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { template_id } = body;

    if (!template_id || typeof template_id !== 'number') {
      return NextResponse.json(
        { error: 'template_id (integer) is required.' },
        { status: 400 }
      );
    }

    // Forward the access token from the browser cookie / Authorization header
    const authHeader = req.headers.get('authorization') || '';

    const backendRes = await fetch(`${cleanBase(BACKEND_URL)}/payments/initiate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify({ template_id }),
    });

    const data = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { error: data?.error || data?.detail || 'Payment initiation failed.' },
        { status: backendRes.status }
      );
    }

    return NextResponse.json(data, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err: unknown) {
    console.error('[aamarPay init] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error.' },
      { status: 500 }
    );
  }
}

