import React from 'react';
import { Editable } from '../ui/BuilderUI';

export const SecHead = ({ label, onChange }: { label: string; onChange: (v: string) => void }) => (
  <div className="mb-2" data-page-breakable data-keep-with-next>
    <div className="text-center">
      <Editable value={label} onChange={onChange} className="sec-head-title text-[13px] font-bold text-gray-700 tracking-wider uppercase" />
    </div>
    <div className="border-b border-gray-400 mt-1" />
  </div>
);
