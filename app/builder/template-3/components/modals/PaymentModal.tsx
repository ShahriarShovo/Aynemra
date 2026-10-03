'use client';
import React, { useState, useEffect } from 'react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PaymentModal({ isOpen, onClose, onSuccess }: PaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [price, setPrice] = useState('$2.99');

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      let currency = 'USD';
      let amount = 2.99;

      if (tz.includes('Europe')) {
        currency = 'EUR';
        amount = 2.50;
      } else if (tz.includes('Asia/Kolkata') || tz.includes('Asia/Calcutta')) {
        currency = 'INR';
        amount = 249;
      } else if (tz.includes('Asia/Dhaka')) {
        currency = 'BDT';
        amount = 299;
      } else if (tz.includes('Australia')) {
        currency = 'AUD';
        amount = 4.50;
      } else if (tz.includes('Canada')) {
        currency = 'CAD';
        amount = 3.99;
      }

      const formatter = new Intl.NumberFormat(navigator.language || 'en-US', {
        style: 'currency',
        currency,
      });
      
      setPrice(formatter.format(amount));
    } catch (e) {
      setPrice('$2.99');
    }
  }, []);

  if (!isOpen) return null;

  const handleBypass = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-center bg-gray-900/40 backdrop-blur-sm print:hidden" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[480px] p-8 relative flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors text-xl font-light">✕</button>

        {isProcessing ? (
          <div className="flex flex-col items-center justify-center py-10">
            <span className="loader scale-150"></span>
            <p className="mt-8 text-sm font-bold text-[#9B92C9] tracking-widest uppercase animate-pulse">
              Processing Payment...
            </p>
          </div>
        ) : (
          <>
            <div className="text-center mb-6 mt-2">
              <div className="w-16 h-16 bg-brand-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-green">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                  <line x1="1" y1="10" x2="23" y2="10"/>
                </svg>
              </div>
              <h2 className="text-[26px] font-bold text-gray-900 tracking-tight">Upgrade to Download</h2>
              <p className="text-[14px] text-gray-600 mt-2 leading-relaxed">
                Unlock high-quality PDF downloads, premium templates, and advanced customization tools.
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-gray-700">One-Time Download</span>
                <span className="text-lg font-black text-brand-charcoal">{price}</span>
              </div>
              <ul className="space-y-2 mt-4">
                <li className="flex items-start gap-2 text-sm text-gray-600">
                  <svg className="w-4 h-4 text-brand-green mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  Remove all Aynemra branding
                </li>
                <li className="flex items-start gap-2 text-sm text-gray-600">
                  <svg className="w-4 h-4 text-brand-green mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  High-resolution ATS-friendly PDF
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              {/* Fake Checkout Button */}
              <button onClick={handleBypass} className="w-full bg-[#111827] hover:bg-[#1f2937] text-white font-bold rounded-xl py-3.5 text-[15px] transition-all shadow-[0_8px_20px_rgba(17,24,39,0.25)] hover:shadow-lg flex items-center justify-center gap-2">
                Pay with Stripe
              </button>
            </div>

            <p className="text-[11px] text-gray-400 text-center mt-5">
              Secure payment processed by Stripe. Cancel anytime.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
