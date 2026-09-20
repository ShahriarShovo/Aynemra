import React from 'react';
import { Editable } from '../ui/BuilderUI';

export const SecHead = ({ label, onChange }: { label: string; onChange: (v: string) => void }) => (
  <div className="mb-2" data-page-breakable data-keep-with-next>
    <div className="text-center">
      <Editable value={label} onChange={onChange} className="text-[11px] font-bold text-gray-700 tracking-widest uppercase" />
    </div>
    <div className="border-b border-gray-400" />
  </div>
);
