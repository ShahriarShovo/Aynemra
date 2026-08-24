'use client';
import React, { useState, useEffect, useRef } from 'react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const BASE_YEAR = 2018;
const PER_PAGE = 12;
type Tab = 'from' | 'to';
interface Sel { month: number; year: number }

interface Props { onConfirm: (v: string) => void; onClose: () => void; align?: 'center' | 'right'; }

export default function DatePickerModal({ onConfirm, onClose, align = 'right' }: Props) {
  const [tab, setTab]         = useState<Tab>('from');
  const [page, setPage]       = useState(0);
  const [fromYear, setFromYear] = useState<number | null>(null);
  const [toYear,   setToYear]   = useState<number | null>(null);
  const [from, setFrom]       = useState<Sel | null>(null);
  const [to,   setTo]         = useState<Sel | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (modalRef.current && !modalRef.current.contains(target)) {
        if (!target.closest('.group\\/date')) {
          onClose();
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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
    if (!from) return;
    onConfirm(`${fmt(from)} – ${to ? fmt(to) : 'Present'}`);
    onClose();
  };

  return (
    <div
      ref={modalRef}
      className={`absolute z-50 top-full mt-1 bg-white rounded-2xl shadow-2xl border border-gray-100 w-60 p-4 ${align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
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

      {/* Preview + Confirm */}
      <div className="text-center mb-2 text-[11px] text-gray-500">
        {from ? fmt(from) : '—'} &nbsp;–&nbsp; {to ? fmt(to) : 'Present'}
      </div>
      <div className="flex gap-2">
        <button onClick={onClose} className="flex-1 py-1.5 border border-gray-200 text-gray-500 rounded-lg text-[12px] hover:bg-gray-50 transition-colors">
          Cancel
        </button>
        <button onClick={confirm} disabled={!from}
          className="flex-1 py-1.5 bg-brand-green disabled:opacity-40 text-white rounded-lg text-[12px] font-bold hover:bg-brand-green-hover transition-colors">
          Apply
        </button>
      </div>
    </div>
  );
}
