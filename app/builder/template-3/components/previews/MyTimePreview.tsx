'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

/* My Time preview — mirrors the live section:
 * segmented wheel with A/B/C… labeled dots connected by lines to the arcs,
 * plus a two-column list of lettered circles + labels. */
export function MyTimePreview() {
  const items = [
    'Designing',
    'Drawing',
    'Establishing',
    'Lunch',
    'Debugging',
    'Tea/Coffee',
  ];

  const count = items.length;
  const cx = 50;
  const cy = 50;
  const R = 23;              // arc radius (centerline)
  const strokeW = 13;        // arc thickness
  const round = (n: number) => Math.round(n * 100) / 100;
  const C = round(2 * Math.PI * R);
  const len = round(C / count);
  const gap = 2.5;           // gap between segments
  const labelRadius = 40;    // distance from center to letter dot

  const mid = Math.ceil(count / 2);
  const left = items.slice(0, mid);
  const right = items.slice(mid);

  const renderRow = (label: string, i: number) => (
    <div key={i} className="flex items-center gap-1.5 py-[1.5px] min-w-0">
      <div className="w-[12px] h-[12px] rounded-full bg-black text-white flex items-center justify-center text-[7px] font-bold shrink-0">
        {String.fromCharCode(65 + i)}
      </div>
      <span className="text-[8.5px] text-gray-700 leading-none truncate font-medium">
        {label}
      </span>
    </div>
  );

  return (
    <div>
      <PreviewHeading label="My time" />
      <div className="flex items-center gap-2.5 mt-1">
        {/* Wheel */}
        <svg
          width={76}
          height={76}
          viewBox="0 0 100 100"
          className="shrink-0 overflow-visible"
        >
          {items.map((_, i) => {
            const angleRad = (i + 0.5) * ((2 * Math.PI) / count) - Math.PI / 2;
            const lx = round(cx + labelRadius * Math.cos(angleRad));
            const ly = round(cy + labelRadius * Math.sin(angleRad));
            const lineX1 = round(cx + (R + strokeW / 2 + 1) * Math.cos(angleRad));
            const lineY1 = round(cy + (R + strokeW / 2 + 1) * Math.sin(angleRad));

            return (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={R}
                  fill="none"
                  stroke="#6b7280"
                  strokeWidth={strokeW}
                  strokeDasharray={`${round(Math.max(0, len - gap))} ${C}`}
                  strokeDashoffset={-round(i * len)}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
                <line
                  x1={lineX1}
                  y1={lineY1}
                  x2={lx}
                  y2={ly}
                  stroke="#000"
                  strokeWidth={1}
                />
                <circle cx={lx} cy={ly} r={5.5} fill="#000" />
                <text
                  x={lx}
                  y={ly}
                  fill="#fff"
                  fontSize="6.5"
                  fontWeight="bold"
                  textAnchor="middle"
                  dy="2.3"
                >
                  {String.fromCharCode(65 + i)}
                </text>
              </g>
            );
          })}
          {/* White hole in the middle */}
          <circle cx={cx} cy={cy} r={R - strokeW / 2 - 1.5} fill="#fff" />
        </svg>

        {/* Two-column list */}
        <div
          className="flex-1 min-w-0 grid grid-cols-2 gap-x-2"
        >
          <div className="flex flex-col gap-1 min-w-0">
            {left.map((label, idx) => renderRow(label, idx))}
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            {right.map((label, idx) => renderRow(label, mid + idx))}
          </div>
        </div>
      </div>
    </div>
  );
}