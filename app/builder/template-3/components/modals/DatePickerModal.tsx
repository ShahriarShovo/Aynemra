'use client';
import React, { useState, useEffect, useRef } from 'react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const BASE_YEAR = 2018;
const PER_PAGE = 12;
type Tab = 'from' | 'to';
interface Sel { month: number; year: number }

interface Props { onConfirm: (v: string) => void; onClose: () => void; align?: 'center' | 'right'; initialValue?: string; }

export default function DatePickerModal({ onConfirm, onClose, align = 'right', initialValue }: Props) {
  const parseSel = (s?: string): Sel | null => {
    if (!s || s === 'Present') return null;
    const p = s.split(' ');
    if (p.length === 2) {
      const month = MONTHS.indexOf(p[0]);
      const year = parseInt(p[1]);
      if (month !== -1 && !isNaN(year)) return { month, year };
    }
    return null;
  };
  
  const initParts = initialValue ? initialValue.split(/\s*[-–]\s*/) : [];
  const initFrom = parseSel(initParts[0]);
  const initTo = parseSel(initParts[1]);

  const [tab, setTab]         = useState<Tab>('from');
  const [page, setPage]       = useState(() => {
    if (initFrom && initFrom.year >= BASE_YEAR) {
      return Math.floor((initFrom.year - BASE_YEAR) / PER_PAGE);
    }
    return 0;
  });
  const currentYear = new Date().getFullYear();
  const [fromYear, setFromYear] = useState<number>(initFrom?.year || currentYear);
  const [toYear,   setToYear]   = useState<number>(initTo?.year || currentYear);
  const [from, setFrom]       = useState<Sel | null>(initFrom);
  const [to,   setTo]         = useState<Sel | null>(initTo);
  const [error, setError]     = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const instanceId = useRef(Math.random().toString());

  useEffect(() => {
    // Notify any existing date pickers to close immediately
    window.dispatchEvent(new CustomEvent('close-date-pickers', { detail: instanceId.current }));

    const handleOtherPicker = (e: Event) => {
      const ce = e as CustomEvent;
      if (ce.detail !== instanceId.current) {
        onClose();
      }
    };
    window.addEventListener('close-date-pickers', handleOtherPicker);

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (modalRef.current && !modalRef.current.contains(target)) {
        // Only ignore clicks on THIS modal's own trigger container
        const myContainer = modalRef.current.closest('.group\\/date');
        if (myContainer && myContainer.contains(target)) {
          return;
        }
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('close-date-pickers', handleOtherPicker);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  const years = Array.from({ length: PER_PAGE }, (_, i) => BASE_YEAR + page * PER_PAGE + i);
  const fmt   = (s: Sel) => `${MONTHS[s.month]} ${s.year}`;
  const activeYear = tab === 'from' ? fromYear : toYear;

  const pickYear  = (y: number) => tab === 'from' ? setFromYear(y) : setToYear(y);
  const pickMonth = (mi: number) => {
    if (tab === 'from') {
      if (!fromYear) return;
      setFrom({ month: mi, year: fromYear });
      setTab('to');
    } else {
      if (!toYear) return;
      setTo({ month: mi, year: toYear });
    }
  };

  const confirm = () => {
    if (!from) {
      setError("Please select a 'From' month first.");
      setTimeout(() => setError(null), 3000);
      return;
    }
    
    let result = `${fmt(from)} – ${to ? fmt(to) : 'Present'}`;
    onConfirm(result);
    onClose();
  };

  return (
    <div
      ref={modalRef}
      className={`absolute z-[100] top-full mt-1 bg-white rounded-2xl shadow-2xl border border-gray-100 w-60 p-4 ${align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
      onClick={e => e.stopPropagation()}
    >
      {/* Tabs */}
      <div className="flex border-b border-gray-100 mb-3">
        {(['from','to'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-1.5 text-[13px] font-semibold capitalize transition-colors
              ${tab===t ? 'text-brand-green border-b-2 border-brand-green' : 'text-gray-400 hover:text-gray-600'}`}>
            {t === 'from' ? 'From' : 'To'}
          </button>
        ))}
      </div>

      {/* Year nav */}
      <div className="flex items-center justify-between mb-2 px-1">
        <button onClick={() => setPage(p=>p-1)} className="text-gray-400 hover:text-gray-700 text-lg leading-none">‹</button>
        <span className="text-[10px] text-gray-400">{years[0]} – {years[PER_PAGE-1]}</span>
        <button onClick={() => setPage(p=>p+1)} className="text-gray-400 hover:text-gray-700 text-lg leading-none">›</button>
      </div>

      {/* Year grid */}
      <div className="grid grid-cols-3 gap-1 mb-3">
        {years.map(y => (
          <button key={y} onClick={() => pickYear(y)}
            className={`py-1.5 rounded-lg text-[12px] font-semibold transition-colors
              ${activeYear===y ? 'bg-brand-green text-white' : 'text-brand-green hover:bg-green-50'}`}>
            {y}
          </button>
        ))}
      </div>

      <div className="border-t border-gray-100 mb-3" />

      {/* Month grid */}
      <div className="grid grid-cols-4 gap-1 mb-4">
        {MONTHS.map((m, i) => {
          const active = tab==='from'
            ? from?.month===i && from?.year===fromYear
            : to?.month===i && to?.year===toYear;
          return (
            <button key={m} onClick={() => pickMonth(i)}
              className={`py-1.5 rounded-lg text-[11px] font-medium transition-colors
                ${active ? 'bg-brand-green text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              {m}
            </button>
          );
        })}
      </div>

      {tab === 'to' && (
        <div className="mb-3">
          <button 
            onClick={() => setTo(null)} 
            className={`w-full py-1.5 rounded-lg text-[11px] font-semibold transition-colors border ${to === null ? 'border-brand-green text-brand-green bg-green-50' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
          >
            Present
          </button>
        </div>
      )}

      {/* Preview + Confirm */}
      {error && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-red-50 text-red-500 border border-red-100 px-3 py-1.5 rounded-lg shadow-sm text-[11px] font-semibold whitespace-nowrap z-10">
          {error}
        </div>
      )}
      <div className="text-center mb-2 text-[11px] text-gray-500">
        {from ? fmt(from) : '—'} &nbsp;–&nbsp; {to ? fmt(to) : 'Present'}
      </div>
      <div className="flex gap-2">
        <button onClick={onClose} className="flex-1 py-1.5 border border-gray-200 text-gray-500 rounded-lg text-[12px] hover:bg-gray-50 transition-colors">
          Cancel
        </button>
        <button onClick={confirm} 
          className="flex-1 py-1.5 bg-brand-blue text-white rounded-lg text-[12px] font-bold hover:bg-brand-blue-hover transition-colors">
          Apply
        </button>
      </div>
    </div>
  );
}
