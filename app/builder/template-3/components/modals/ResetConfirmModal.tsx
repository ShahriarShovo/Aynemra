'use client';
import React from 'react';

interface ResetConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ResetConfirmModal({ onConfirm, onCancel }: ResetConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-center bg-gray-900/40 backdrop-blur-sm px-4" onClick={onCancel}>
      <div 
        className="bg-white rounded-lg shadow-2xl w-full max-w-md p-8 relative flex flex-col items-center text-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-3">Reset Resume?</h2>
        <p className="text-[15px] text-gray-600 mb-8 leading-relaxed">
          Are you sure you want to reset everything to the default blank state? 
          <br className="hidden sm:block" /> All your unsaved changes will be permanently lost.
        </p>

        <div className="flex gap-4 w-full">
          <button 
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className="flex-1 py-2.5 px-4 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
          >
            Yes, Reset
          </button>
        </div>
      </div>
    </div>
  );
}
