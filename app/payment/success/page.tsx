'use client';
import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { formatApiError } from '@/lib/apiClient';
import { uploadCvPdf } from '@/lib/paymentClient';

// ─── Icons ────────────────────────────────────────────────────────────────────
const CheckCircleIcon = () => (
  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500">
    <circle cx="12" cy="12" r="10" /><polyline points="9 12 11 14 15 10" />
  </svg>
);
const UploadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);
const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);
const LoadingSpinner = () => (
  <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const cv_document_id = searchParams.get('cv_document_id') ?? '';
  const transaction_id = searchParams.get('transaction_id') ?? '';

  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') setSelectedFile(file);
  };

  const handleUpload = useCallback(async () => {
    if (!selectedFile || !cv_document_id) return;

    setUploadStatus('uploading');
    setUploadError(null);

    try {
      await uploadCvPdf(Number(cv_document_id), selectedFile);
      setUploadStatus('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? formatApiError(err.message) : 'Upload failed. Please try again.';
      setUploadError(msg);
      setUploadStatus('error');
    }
  }, [selectedFile, cv_document_id]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-purple-50/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-[520px] p-8 flex flex-col items-center gap-6">

        {/* Success Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center ring-4 ring-emerald-100">
            <CheckCircleIcon />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 font-heading tracking-tight">
            Payment Successful
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Your payment has been verified. Upload your CV PDF below to complete the process and receive your download.
          </p>
          {transaction_id && (
            <p className="text-xs text-gray-400 font-mono bg-gray-50 px-3 py-1 rounded-lg border border-gray-100">
              Ref: {transaction_id}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gray-100" />

        {/* Upload Section */}
        {cv_document_id ? (
          <div className="w-full space-y-4">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider text-center">
              Upload Your CV PDF
            </h2>

            {uploadStatus === 'success' ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
                  <CheckCircleIcon />
                </div>
                <p className="text-sm font-bold text-emerald-700">CV Uploaded Successfully!</p>
                <p className="text-xs text-gray-500">Your file has been securely stored.</p>
              </div>
            ) : (
              <>
                {/* Drop Zone */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`w-full border-2 border-dashed rounded-xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-brand-purple bg-purple-50/50'
                      : selectedFile
                      ? 'border-emerald-400 bg-emerald-50/40'
                      : 'border-gray-200 hover:border-brand-purple/50 hover:bg-gray-50/50'
                  }`}
                  onClick={() => document.getElementById('pdf-upload-input')?.click()}
                >
                  <input
                    id="pdf-upload-input"
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <UploadIcon />
                  {selectedFile ? (
                    <div className="text-center">
                      <p className="text-sm font-semibold text-gray-800 truncate max-w-[260px]">{selectedFile.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{(selectedFile.size / 1024).toFixed(0)} KB — Click to change</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="text-sm font-semibold text-gray-700">Drop your PDF here</p>
                      <p className="text-xs text-gray-400 mt-0.5">or click to browse</p>
                    </div>
                  )}
                </div>

                {/* Upload Error */}
                {uploadStatus === 'error' && uploadError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    {uploadError}
                  </p>
                )}

                {/* Upload Button */}
                <button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploadStatus === 'uploading'}
                  className="w-full flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-hover disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 font-bold rounded-xl py-3 text-sm transition-all shadow-md hover:shadow-lg"
                >
                  {uploadStatus === 'uploading' ? (
                    <><LoadingSpinner /><span>Uploading…</span></>
                  ) : (
                    <><DownloadIcon /><span>Upload CV PDF</span></>
                  )}
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="w-full text-center py-4">
            <p className="text-sm text-gray-500">
              Your payment is verified. Return to the builder to download your resume.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="w-full flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            onClick={() => router.push('/dashboard/templates')}
            className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-sm transition-colors"
          >
            <HomeIcon />
            Back to Templates
          </button>
        </div>

        {/* Footer note */}
        <p className="text-[11px] text-gray-400 text-center leading-relaxed">
          Payments are processed securely via aamarPay. Contact support if you experience any issues.
        </p>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">Loading…</div>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
}
