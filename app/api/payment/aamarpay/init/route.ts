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

function extractBackendHtmlError(raw: string, status: number): string {
  const excMatch = raw.match(/<pre[^>]*class=["'][^"']*exception_value[^"']*["'][^>]*>([\s\S]*?)<\/pre>/i);
  const titleMatch = raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const extracted = (excMatch?.[1] || titleMatch?.[1] || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return extracted
    ? `Backend payment service error (${status}): ${extracted.slice(0, 220)}`
    : `Backend payment service returned an invalid HTML response (HTTP ${status}).`;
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
        Accept: 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify({ template_id }),
    });

    const rawText = await backendRes.text();
    let data: Record<string, unknown> | null = null;
    try {
      data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    } catch {
      const msg = extractBackendHtmlError(rawText, backendRes.status);
      console.error('[aamarPay init] Non-JSON backend response:', backendRes.status, rawText.slice(0, 500));
      return NextResponse.json(
        { error: msg },
        { status: backendRes.status >= 400 ? backendRes.status : 502 }
      );
    }

    if (!backendRes.ok) {
      return NextResponse.json(
        { error: data?.error || data?.detail || `Payment initiation failed (${backendRes.status}).` },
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

