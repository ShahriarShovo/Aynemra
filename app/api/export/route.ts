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

    // Allow overriding the executable path via environment variable (optional)
    const executablePath =
      process.env.CHROMIUM_EXECUTABLE_PATH ||
      (await chromium.executablePath('https://github.com/Sparticuz/chromium/releases/download/v147.0.0/chromium-v147.0.0-pack.x64.tar'));

    return playwrightCore.launch({
      args: chromium.args,
      executablePath,
      headless: true,
    });
  } else {
    // Local dev — use the full playwright package (has bundled Chromium)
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

    // Inject the ALREADY PAGINATED HTML — export page does not re-paginate.
    await page.addInitScript((data: any) => {
      (window as any).__EXPORT_DATA__ = data;
    }, { preparedHtml, pageCount, showBranding });


    page.on('console', (msg) => {
      console.log('[Export Browser]', msg.type(), msg.text());
    });

    page.on('pageerror', (error) => {
      console.error('[Export Browser Error]', error);
    });

    const response = await page.goto(exportUrl, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });

    console.log('[Export Page] Status:', response?.status());
    console.log('[Export Page] URL:', page.url());

    await page.waitForSelector('#export-ready', {
      state: 'attached',
      timeout: 30000,
    }).catch(async (error) => {
      const diagnostics = await page.evaluate(() => ({
        exportData: (window as any).__EXPORT_DATA__
          ? {
            hasHtml: !!(window as any).__EXPORT_DATA__.preparedHtml,
            htmlLength:
              (window as any).__EXPORT_DATA__.preparedHtml?.length ?? 0,
            pageCount: (window as any).__EXPORT_DATA__.pageCount,
          }
          : null,
        pageTitle: document.title,
        bodyText: document.body.innerText.slice(0, 1000),
        readyElement: !!document.querySelector('#export-ready'),
      }));

      console.error('[Export Page Diagnostics]', diagnostics);
      throw error;
    });

    // Extra settle frames so print layout is committed.
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await new Promise(r => setTimeout(r, 200));

    if (format === 'png') {
      const buffer = await page.screenshot({ fullPage: true });
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Content-Disposition': 'attachment; filename="resume.png"',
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
      },
    });
  } catch (error: any) {
    console.error('[Export API Error]', error);
    return NextResponse.json({ error: 'Failed to generate export', details: error.message }, { status: 500 });
  } finally {
    if (browser) await browser.close();
  }
}
