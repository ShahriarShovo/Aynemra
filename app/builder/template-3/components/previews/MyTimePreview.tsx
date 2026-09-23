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
  const cx = 60;
  const cy = 60;
  const R = 28;              // arc radius (centerline)
  const strokeW = 16;        // arc thickness
  const C = 2 * Math.PI * R;
  const len = C / count;
  const gap = 3;             // gap between segments, in arc length
  const labelRadius = 50;    // distance from center to letter dot

  const mid = Math.ceil(count / 2);
  const left = items.slice(0, mid);
  const right = items.slice(mid);

  const renderRow = (label: string, i: number) => (
    <div key={i} className="flex items-start gap-[5px] py-[1px] min-w-0">
      <div className="w-[13px] h-[13px] rounded-full bg-black text-white flex items-center justify-center text-[7px] font-bold shrink-0 mt-[1px]">
        {String.fromCharCode(65 + i)}
      </div>
      <span className="text-[9px] text-gray-700 leading-tight flex-1 min-w-0 [overflow-wrap:anywhere]">
        {label}
      </span>
    </div>
  );

  return (
    <div>
      <PreviewHeading label="My time" />
      <div className="flex items-center gap-2 mt-2">
        {/* Wheel */}
        <svg
          width={120}
          height={120}
          viewBox="0 0 120 120"
          className="shrink-0 overflow-visible"
        >
          {items.map((_, i) => {
            const angleRad = (i + 0.5) * ((2 * Math.PI) / count) - Math.PI / 2;
            const lx = cx + labelRadius * Math.cos(angleRad);
            const ly = cy + labelRadius * Math.sin(angleRad);
            const lineX1 = cx + (R + strokeW / 2 + 1) * Math.cos(angleRad);
            const lineY1 = cy + (R + strokeW / 2 + 1) * Math.sin(angleRad);

            return (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={R}
                  fill="none"
                  stroke="#6b7280"
                  strokeWidth={strokeW}
                  strokeDasharray={`${Math.max(0, len - gap)} ${C}`}
                  strokeDashoffset={-(i * len)}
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
                <circle cx={lx} cy={ly} r={7} fill="#000" />
                <text
                  x={lx}
                  y={ly}
                  fill="#fff"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  dy="2.8"
                >
                  {String.fromCharCode(65 + i)}
                </text>
              </g>
            );
          })}
          {/* White hole in the middle */}
          <circle cx={cx} cy={cy} r={R - strokeW / 2 - 2} fill="#fff" />
        </svg>

        {/* Two-column list */}
        <div
          className="flex-1 min-w-0 grid gap-x-3 gap-y-[1px]"
          style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' }}
        >
          <div className="flex flex-col gap-[1px] min-w-0">
            {left.map((label, idx) => renderRow(label, idx))}
          </div>
          <div className="flex flex-col gap-[1px] min-w-0">
            {right.map((label, idx) => renderRow(label, mid + idx))}
          </div>
        </div>
      </div>
    </div>
  );
}