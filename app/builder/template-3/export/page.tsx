'use client';

import React, { useEffect, useState } from 'react';
import { A4_W, A4_H, BRANDING_HEIGHT } from '../a4';

interface ExportData {
  preparedHtml: string;
  pageCount: number;
  showBranding: boolean;
}

declare global {
  interface Window {
    __EXPORT_DATA__?: ExportData;
  }
}

export default function ExportPage() {
  const [data, setData] = useState<ExportData | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let animationFrameIds: number[] = [];

    const loadExportData = () => {
      if (cancelled) return;

      const injected = window.__EXPORT_DATA__;

      if (injected?.preparedHtml && injected.pageCount > 0) {
        console.log('[export] Data received:', {
          htmlLength: injected.preparedHtml.length,
          pageCount: injected.pageCount,
          showBranding: injected.showBranding,
        });

        setData(injected);

        animationFrameIds = [
          requestAnimationFrame(() => {
            animationFrameIds = [
              requestAnimationFrame(() => {
                animationFrameIds = [
                  requestAnimationFrame(() => {
                    if (!cancelled) {
                      setIsReady(true);
                    }
                  }),
                ];
              }),
            ];
          }),
        ];

        return;
      }

      attempts++;

      if (attempts < 100) {
        timeoutId = setTimeout(loadExportData, 100);
      } else {
        console.error(
          '[export] Failed to receive __EXPORT_DATA__ after 10 seconds',
          window.__EXPORT_DATA__
        );
      }
    };

    loadExportData();

    return () => {
      cancelled = true;

      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }

      animationFrameIds.forEach(cancelAnimationFrame);
    };
  }, []);

  if (!data) return null;

  const { preparedHtml, pageCount, showBranding } = data;

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        /* Make the PDF paper EXACTLY match the preview container.
           A4 is 793.7x1122.5 CSS px, which is 0.3x0.5 px smaller than
           our 794x1123 canvas. That sub-pixel difference is enough to
           cause Chromium's print engine to scale content and land page
           breaks in different positions than the browser. Setting the
           paper to 794x1123 px eliminates the mismatch. */
        @page {
          size: 794px 1123px;
          margin: 0;
        }

        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          width: 794px !important;
        }

        /* Each .resume-page becomes exactly one PDF page.
           Force the dimensions in all modes so screen and print agree. */
        .resume-page {
          width: 794px !important;
          height: 1123px !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          position: relative !important;
          background: #ffffff !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          break-after: page !important;
          page-break-after: always !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }

        .resume-page:last-child {
          break-after: auto !important;
          page-break-after: auto !important;
        }

        /* Neutralize every descendant's break hints so Chromium does NOT
           add extra breaks inside a page. Our paginator already reserved
           the space; any browser-native break is unwanted. */
        .resume-page [data-page-breakable],
        .resume-page .sec-wrapper,
        .resume-page .canvas-container {
          break-inside: auto !important;
          page-break-inside: auto !important;
          break-before: auto !important;
          page-break-before: auto !important;
          break-after: auto !important;
          page-break-after: auto !important;
        }

        .resume-page *,
        .resume-page *::before,
        .resume-page *::after {
          animation: none !important;
          transition: none !important;
          caret-color: transparent !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      `,
        }}
      />

      {Array.from({ length: pageCount }).map((_, i) => (
        <div
          key={i}
          className="resume-page"
          style={{ width: A4_W, height: A4_H }}
        >
          <div
            style={{
              position: 'absolute',
              top: -i * A4_H,
              left: 0,
              width: A4_W,
            }}
            dangerouslySetInnerHTML={{ __html: preparedHtml }}
          />

          {showBranding && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: BRANDING_HEIGHT,
                background: '#ffffff',
                borderTop: '1px solid #F3F4F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingLeft: 40,
                paddingRight: 40,
                zIndex: 5,
                boxSizing: 'border-box',
              }}
            >
              <span
                style={{
                  fontSize: 9,
                  color: '#a0a0a0',
                  fontWeight: 500,
                }}
              >
                www.aynemra.site
              </span>

              <span
                style={{
                  fontSize: 9,
                  color: '#a0a0a0',
                  fontWeight: 500,
                  letterSpacing: '0.05em',
                }}
              >
                POWERED BY AYNEMRA
              </span>
            </div>
          )}
        </div>
      ))}

      {isReady && (
        <div id="export-ready" style={{ display: 'none' }} />
      )}
    </>
  );
}