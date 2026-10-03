"use client";
import React from "react";
import Link from "next/link";

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-brand-green">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

export default function BillingPage() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-brand-charcoal tracking-tight mb-2 font-heading">Billing & Subscription</h1>
        <p className="text-gray-500 text-sm">Manage your billing information and view past invoices.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Current Plan */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-purple/5 rounded-bl-full pointer-events-none"></div>
            
            <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-purple"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Current Plan
            </h2>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 p-6 bg-gray-50 rounded-xl border border-gray-100">
              <div>
                <p className="text-sm font-semibold text-brand-purple uppercase tracking-widest mb-1">Free Tier</p>
                <div className="flex items-end gap-1">
                  <span className="text-4xl font-extrabold text-brand-charcoal">$0</span>
                  <span className="text-gray-500 mb-1">/month</span>
                </div>
              </div>
              <div className="flex-shrink-0">
                <button className="bg-brand-charcoal hover:bg-black text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md">
                  Upgrade to Pro
                </button>
              </div>
            </div>

            <h3 className="font-bold text-gray-800 text-sm mb-4">Your current benefits:</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-gray-600">
                <CheckIcon /> Access to 2 standard templates
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-600">
                <CheckIcon /> Unlimited PDF downloads
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-600">
                <CheckIcon /> Basic ATS optimization check
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Payment Methods</h2>
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl mb-4 bg-gray-50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-8 bg-white border border-gray-200 rounded flex items-center justify-center">
                  {/* Visa Icon mock */}
                  <span className="font-black text-blue-800 text-[10px] italic">VISA</span>
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">•••• •••• •••• 4242</p>
                  <p className="text-xs text-gray-500">Expires 12/28</p>
                </div>
              </div>
              <button className="text-sm font-bold text-gray-400 hover:text-red-500 transition-colors">Remove</button>
            </div>
            <button className="text-sm font-bold text-brand-purple hover:text-brand-purple-dark transition-colors flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add payment method
            </button>
          </div>

        </div>

        {/* Right Column: Billing History */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Billing History</h2>
            
            <div className="space-y-0">
              {/* Empty State Mock */}
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </div>
                <p className="font-bold text-gray-700 text-sm mb-1">No invoices yet</p>
                <p className="text-xs text-gray-500">You are currently on the free plan.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
