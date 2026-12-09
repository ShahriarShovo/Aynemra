import { NextRequest, NextResponse } from 'next/server';

// ─── UddoktaPay Success Callback ──────────────────────────────────────────────
// POST & GET /api/payment/uddoktapay/success
// Receives UddoktaPay callback payload / query params (e.g. invoice_id, transaction_id)
// Forwards to backend: POST /payments/callback/uddoktapay/success/
// ──────────────────────────────────────────────────────────────────────────────

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

function cleanBase(url: string) {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

async function extractCallbackParams(req: NextRequest): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const url = new URL(req.url);
  url.searchParams.forEach((value, key) => {
    result[key] = value;
  });

  if (req.method === 'POST') {
    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const text = await req.text();
      new URLSearchParams(text).forEach((value, key) => {
        result[key] = value;
      });
    } else {
      const body = await req.json().catch(() => ({}));
      if (body && typeof body === 'object') {
        for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
          if (value !== null && value !== undefined) {
            result[key] = String(value);
          }
        }
      }
    }
  }

  return result;
}

async function handleSuccessCallback(req: NextRequest) {
  try {
    const params = await extractCallbackParams(req);
    const search = new URL(req.url).search || '';

    const backendRes = await fetch(
      `${cleanBase(BACKEND_URL)}/payments/callback/uddoktapay/success/${search}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(params),
        redirect: 'manual',
      }
    );

    // Backend returns 302 redirect to the frontend /payment/success page
    if (backendRes.status >= 300 && backendRes.status < 400) {
      const location = backendRes.headers.get('location');
      if (location) {
        const target = location.startsWith('http')
          ? new URL(location)
          : new URL(location, req.url);
        return NextResponse.redirect(
          new URL(`${target.pathname}${target.search}`, req.url),
          { status: 302 }
        );
      }
    }

    const rawText = await backendRes.text();
    let data: Record<string, unknown> = {};
    try {
      data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    } catch {
      console.error('[UddoktaPay success] Non-JSON backend response:', backendRes.status, rawText.slice(0, 400));
      const failUrl = `/payment/fail?error=${encodeURIComponent(`Payment verification returned an invalid response (${backendRes.status}).`)}`;
      return NextResponse.redirect(new URL(failUrl, req.url), { status: 302 });
    }

    if (!backendRes.ok) {
      const errMsg = String(data?.error || data?.detail || 'Payment verification failed.');
      const failUrl = `/payment/fail?error=${encodeURIComponent(errMsg)}`;
      return NextResponse.redirect(new URL(failUrl, req.url), { status: 302 });
    }

    const cv_document_id = data.cv_document_id ?? params.cv_document_id ?? '';
    const transaction_id = String(
      data.transaction_id ?? params.transaction_id ?? params.invoice_id ?? ''
    );
    const payment_status = String(data.payment_status ?? 'paid');
    const redirectUrl = `/payment/success?cv_document_id=${encodeURIComponent(String(cv_document_id))}&transaction_id=${encodeURIComponent(transaction_id)}&status=${encodeURIComponent(payment_status)}`;

    return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
  } catch (err: unknown) {
    console.error('[UddoktaPay success] Error:', err);
    const redirectUrl = `/payment/fail?error=${encodeURIComponent('An unexpected error occurred.')}`;
    return NextResponse.redirect(new URL(redirectUrl, req.url), { status: 302 });
  }
}

export async function POST(req: NextRequest) {
  return handleSuccessCallback(req);
}

export async function GET(req: NextRequest) {
  return handleSuccessCallback(req);
}

