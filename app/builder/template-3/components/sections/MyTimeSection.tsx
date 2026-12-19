
import React from 'react';
import { SectionProps } from './types';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

/* ── Multi-line editable ────────────────────────────────────────────────────
 * Editable (from BuilderUI) renders a single-line element (likely <input>),
 * which by spec cannot wrap. This local replacement uses an auto-growing
 * <textarea> so long text wraps and the row grows vertically instead of
 * overflowing horizontally.
 * ------------------------------------------------------------------------- */
function WrapEditable({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
      onMouseDown={e => e.stopPropagation()}
      onPointerDown={e => e.stopPropagation()}
      draggable={false}
      className={`bg-transparent outline-none border-none p-0 m-0 w-full resize-none ${className || ''}`}
      style={{
        overflowWrap: 'anywhere',
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
        overflow: 'hidden',
        font: 'inherit',
        color: 'inherit',
        lineHeight: 'inherit',
        letterSpacing: 'inherit',
      }}
    />
  );
}

export const MyTimeSection = ({
  data,
  onChange,
  activeSection,
  activeEntry,
  setActiveEntry,
  labels,
  onLabelChange,
  onSectionClick,
  sectionOrder,
  onSectionsChange,
  isPreviewMode = false,
  isAtsMode = true,
  removeSection,
}: SectionProps) => {
  const up = (patch: Partial<ResumeData>) => {
    onChange({ ...data, ...patch });
  };

  const clickSection = (id: string) => onSectionClick(id);
  const setLabel = (key: string, v: string) => onLabelChange(key, v);

  const secCls = (id: string) => `sec-wrapper transition-all duration-200 ${!isPreviewMode
    ? `rounded-lg border border-transparent ${activeSection === id ? 'active-section-style border-brand-green/30 bg-green-50/10' : 'hover:border-gray-200'
    } ${isAtsMode ? 'px-1' : ''}`
    : ''
    }`;

  const moveSection = (id: string, dir: number) => {
    const idx = sectionOrder.indexOf(id);
    if (idx === -1) return;

    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= sectionOrder.length) return;

    const newOrder = [...sectionOrder];
    newOrder[idx] = newOrder[newIdx];
    newOrder[newIdx] = id;

    onSectionsChange(newOrder);
  };

  const items = data.myTime || [];

  type MyTimeItem = (typeof items)[number];

  const myTimeUp = (
    i: number,
    patch: Partial<MyTimeItem>
  ) => {
    const arr = [...items];
    arr[i] = { ...arr[i], ...patch };
    up({ myTime: arr });
  };

  const count = Math.max(1, items.length);
  const R = 35;
  const C = 2 * Math.PI * R;
  const len = C / count;
  const gap = 3;
  const cx = 80,
    cy = 80;

  const moveMyTimeEntry = (i: number, dir: number) => {
    const arr = [...items];

    if (i + dir < 0 || i + dir >= arr.length) return;

    const [moved] = arr.splice(i, 1);
    arr.splice(i + dir, 0, moved);

    up({ myTime: arr });
  };

  const deleteMyTimeEntry = (i: number) => {
    const arr = [...items];
    arr.splice(i, 1);
    up({ myTime: arr });
  };

  const reorderMyTimeEntry = (from: number, to: number) => {
    if (from === to) return;

    const arr = [...items];

    if (from < 0 || from >= arr.length || to < 0 || to >= arr.length) return;

    const [moved] = arr.splice(from, 1);
    arr.splice(to, 0, moved);

    up({ myTime: arr });
  };

  const addMyTimeEntry = () => {
    const newId = nanoid();

    up({
      myTime: [...items, { id: newId, label: '' }]
    });

    setActiveEntry(newId);
  };

  const mid = Math.ceil(items.length / 2);
  const leftItems = items.slice(0, mid);
  const rightItems = items.slice(mid);

  const renderItemEntry = (it: MyTimeItem, i: number) => (
    <Entry
      key={it.id}
      id={it.id}
      index={i}
      active={activeEntry}
      onActivate={setActiveEntry}
      onMoveUp={() => moveMyTimeEntry(i, -1)}
      onMoveDown={() => moveMyTimeEntry(i, 1)}
      onDelete={() => deleteMyTimeEntry(i)}
      canDelete={true}
      arrKey="myTime"
      onReorder={(from, to) => reorderMyTimeEntry(from, to)}
      isPreviewMode={isPreviewMode}
      isFirst={i === 0}
      isLast={i === items.length - 1}
      onAddEntry={addMyTimeEntry}
    >
      <div className="flex items-start gap-2 py-0.5 min-w-0 w-full">
        <div className="w-[18px] h-[18px] rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-[1px]">
          {String.fromCharCode(65 + i)}
        </div>

        {isPreviewMode ? (
          <span className="text-[11px] text-gray-700 leading-tight block flex-1 min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
            {it.label || 'Activity / Initiative'}
          </span>
        ) : (
          <WrapEditable
            value={it.label}
            onChange={val => myTimeUp(i, { label: val })}
            placeholder="Activity / Initiative"
            className="text-[11px] text-gray-700 leading-tight flex-1 min-w-0"
          />
        )}
      </div>
    </Entry>
  );

  return (
    <div className={secCls('myTime')} onClick={() => clickSection('myTime')}>
      <SecHead
        label={labels.myTime || 'My Time'}
        onChange={v => setLabel('myTime', v)}
      />

      {activeSection === 'myTime' && (
        <Toolbar
          onAdd={addMyTimeEntry}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('myTime', -1)}
          onMoveDown={() => moveSection('myTime', 1)}
          onDeleteSection={() => removeSection('myTime')}
          isFirst={sectionOrder.indexOf('myTime') === 0}
          isLast={sectionOrder.indexOf('myTime') === sectionOrder.length - 1}
        />
      )}

      <div className="flex items-center mt-2">
        <svg
          width={160}
          height={160}
          viewBox="0 0 160 160"
          className="shrink-0 overflow-visible"
        >
          {items.map((it, i) => {
            const angleRad = (i + 0.5) * ((2 * Math.PI) / count) - Math.PI / 2;
            const labelRadius = 65;
            const lx = cx + labelRadius * Math.cos(angleRad);
            const ly = cy + labelRadius * Math.sin(angleRad);
            const lineX1 = cx + 45 * Math.cos(angleRad);
            const lineY1 = cy + 45 * Math.sin(angleRad);

            return (
              <g key={it.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={R}
                  fill="none"
                  stroke="#6b7280"
                  strokeWidth={20}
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
                  strokeWidth={1.5}
                />

                <circle cx={lx} cy={ly} r={9} fill="#000" />

                <text
                  x={lx}
                  y={ly}
                  fill="#fff"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                  dy="3.5"
                >
                  {String.fromCharCode(65 + i)}
                </text>
              </g>
            );
          })}

          <circle cx={cx} cy={cy} r={22} fill="#fff" />
        </svg>

        <div
          className="flex-1 min-w-0 grid gap-x-6 gap-y-1 ml-6"
          style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' }}
        >
          <div className="flex flex-col gap-1 min-w-0">
            {leftItems.map((it, idx) =>
              renderItemEntry(it, idx)
            )}
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            {rightItems.map((it, idx) =>
              renderItemEntry(it, mid + idx)
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
