'use client';
import React from 'react';
import { A4_PX, PAGE_BOTTOM_MARGIN } from '../paginateLayout';

interface Props {
    pageCount: number;
    showBranding: boolean;
    gapColor?: string;
}

/** শুধু editor canvas-এর উপর বসে; কোনো জায়গা দখল করে না */
export default function PageOverlays({ pageCount, showBranding, gapColor = '#F5F5F5' }: Props) {
    return (
        <>
            {/* প্রতি page-এর content কোথায় শেষ হতে হবে */}
            {Array.from({ length: pageCount }).map((_, i) => (
                <div
                    key={`limit-${i}`}
                    className="absolute left-[220px] right-0 pointer-events-none z-[90] border-t border-dashed border-rose-300"
                    style={{ top: (i + 1) * A4_PX - PAGE_BOTTOM_MARGIN }}
                >
                    <span className="absolute right-2 top-0.5 text-[9px] text-rose-400">Page {i + 1} limit</span>
                </div>
            ))}

            {Array.from({ length: pageCount - 1 }).map((_, i) => (
                <React.Fragment key={`break-${i}`}>
                    {showBranding && (
                        <div
                            className="absolute left-0 right-0 flex justify-between items-center pointer-events-none z-[95]"
                            style={{ top: (i + 1) * A4_PX - 44, height: 32, paddingLeft: 16, paddingRight: 24, fontSize: 8.5, fontFamily: 'system-ui, sans-serif' }}
                        >
                            <span style={{ color: 'rgba(255,255,255,0.55)' }}>www.aynemra.site</span>
                            <span style={{ color: '#a0a0a0' }}>POWERED BY AYNEMRA</span>
                        </div>
                    )}
                    <div
                        className="absolute left-0 w-full flex items-center justify-center pointer-events-none z-[100]"
                        style={{
                            top: (i + 1) * A4_PX - 12,
                            height: 24,
                            backgroundColor: gapColor,
                            boxShadow: 'inset 0 4px 6px -4px rgba(0,0,0,0.1), inset 0 -4px 6px -4px rgba(0,0,0,0.1)',
                        }}
                    >
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                            Page {i + 1} / {pageCount}
                        </span>
                    </div>
                </React.Fragment>
            ))}
        </>
    );
}