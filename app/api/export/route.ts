import { NextRequest, NextResponse } from 'next/server';
import { chromium } from 'playwright';

export async function POST(req: NextRequest) {
  let browser;
  try {
    const { preparedHtml, pageCount, showBranding, format = 'pdf' } = await req.json();

    if (!preparedHtml || !pageCount) {
      return NextResponse.json({ error: 'Missing paginated HTML' }, { status: 400 });
    }

    const baseUrl = new URL(req.url).origin;
    const exportUrl = `${baseUrl}/builder/template-3/export`;

    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
    });

    const page = await browser.newPage({
      viewport: { width: 794, height: 1123 },
      deviceScaleFactor: 2,
    });

    // Inject the ALREADY PAGINATED HTML — export page does not re-paginate.
    await page.addInitScript((data: any) => {
      (window as any).__EXPORT_DATA__ = data;
    }, { preparedHtml, pageCount, showBranding });

    await page.goto(exportUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('#export-ready', { state: 'attached', timeout: 15000 });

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
