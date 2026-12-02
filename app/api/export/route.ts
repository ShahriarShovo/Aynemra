import { NextRequest, NextResponse } from 'next/server';

// ─── Vercel-compatible Chromium setup ────────────────────────────────────────
// On Vercel (serverless), the full `playwright` package cannot launch Chromium
// because no binary is bundled. Instead we use:
//   • @sparticuz/chromium  — a pre-built Chromium that ships as an npm package
//   • playwright-core      — the Playwright API without any bundled browser
//
// Locally (NODE_ENV !== 'production') we fall back to the standard `playwright`
// package so that `npm run dev` still works without any extra setup.
// ─────────────────────────────────────────────────────────────────────────────

export const maxDuration = 60; // seconds — Vercel Pro allows up to 300

async function getBrowser() {
  if (process.env.NODE_ENV === 'production') {
    const chromium = (await import('@sparticuz/chromium-min')).default;
    const { chromium: playwrightCore } = await import('playwright-core');

    const executablePath =
      process.env.CHROMIUM_EXECUTABLE_PATH ||
      (await chromium.executablePath('https://github.com/Sparticuz/chromium/releases/download/v147.0.0/chromium-v147.0.0-pack.x64.tar'));

    return playwrightCore.launch({
      args: chromium.args,
      executablePath,
      headless: true,
    });
  } else {
    const { chromium } = await import('playwright');
    return chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
    });
  }
}

export async function POST(req: NextRequest) {
  let browser;
  try {
    const { preparedHtml, pageCount, showBranding, format = 'pdf' } = await req.json();

    if (!preparedHtml || !pageCount) {
      return NextResponse.json({ error: 'Missing paginated HTML' }, { status: 400 });
    }

    const baseUrl = new URL(req.url).origin;
    const exportUrl = `${baseUrl}/builder/template-3/export`;

    browser = await getBrowser();

    const page = await browser.newPage({
      viewport: { width: 794, height: 1123 },
      deviceScaleFactor: 2,
    });

    // Block third-party auth/tracking scripts that delay export rendering
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.includes('accounts.google.com')) {
        return route.abort();
      }
      return route.continue();
    });

    // Inject the ALREADY PAGINATED HTML — export page does not re-paginate.
    await page.addInitScript((data: { preparedHtml: string; pageCount: number; showBranding: boolean }) => {
      (window as unknown as Record<string, unknown>).__EXPORT_DATA__ = data;
    }, { preparedHtml, pageCount, showBranding });

    page.on('pageerror', (error) => {
      console.error('[Export Browser Error]', error);
    });

    const response = await page.goto(exportUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 20000,
    });

    const finalUrl = page.url();
    if (!finalUrl.includes('/builder/template-3/export')) {
      throw new Error(`Unexpected redirect during PDF export (${response?.status()} -> ${finalUrl})`);
    }

    await page.waitForSelector('#export-ready', {
      state: 'attached',
      timeout: 15000,
    }).catch(async (error) => {
      const diagnostics = await page.evaluate(() => ({
        url: window.location.href,
        hasExportData: !!(window as unknown as Record<string, unknown>).__EXPORT_DATA__,
        pageTitle: document.title,
        bodyText: document.body.innerText.slice(0, 500),
      }));
      console.error('[Export Page Diagnostics]', diagnostics);
      throw error;
    });

    // Wait for fonts & extra settle frames so print layout matches preview exactly
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    });
    await new Promise((r) => setTimeout(r, 120));

    if (format === 'png') {
      const buffer = await page.screenshot({ fullPage: true });
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Content-Disposition': 'attachment; filename="resume.png"',
          'Cache-Control': 'no-store',
        },
      });
    }

    const buffer = await page.pdf({
      printBackground: true,
      preferCSSPageSize: true,
      scale: 1,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
      pageRanges: pageCount ? `1-${pageCount}` : undefined,
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="resume.pdf"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown export error';
    console.error('[Export API Error]', error);
    return NextResponse.json({ error: 'Failed to generate export', details: message }, { status: 500 });
  } finally {
    if (browser) await browser.close();
  }
}
