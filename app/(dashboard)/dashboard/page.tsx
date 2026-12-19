
"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  fetchMyCvDocuments,
  fetchMyCvDownloadUrl,
  downloadRemotePdf,
  type MyCvDocument,
} from "@/lib/paymentClient";

function formatDate(date?: string | null): string {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getFileName(cv: MyCvDocument): string {
  return cv.file_name || cv.title || `resume-${cv.id}.pdf`;
}

export default function DashboardPage() {
  const [resumes, setResumes] = useState<MyCvDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(resumes.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentResumes = resumes.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Load resumes from API
  const loadResumes = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetchMyCvDocuments();

      const resumeList = Array.isArray(response?.results)
        ? response.results
        : [];

      setResumes(resumeList);
      setCurrentPage(1);
    } catch (error: unknown) {
      console.error("Failed to load CV documents:", error);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Unable to load your resumes. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchResumes = async () => {
      await loadResumes();
    };

    fetchResumes();
  }, [loadResumes]);

  // Download resume
  const handleDownload = async (cv: MyCvDocument) => {
    if (downloadingId !== null) return;

    setDownloadingId(cv.id);

    try {
      const response = await fetchMyCvDownloadUrl(cv.id);

      const secureUrl =
        response.download_url ||
        response.url ||
        response.secure_url ||
        response.pdf_url;

      if (!secureUrl) {
        throw new Error("The server did not return a download URL.");
      }

      await downloadRemotePdf(secureUrl, getFileName(cv));
    } catch (error: unknown) {
      console.error("CV download failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to download this resume. Please try again."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  // Pagination handlers
  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-charcoal tracking-tight font-heading">
            My Resumes
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Manage, download and access your saved resumes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            Total resumes:
          </span>

          <span className="px-3 py-1.5 rounded-lg bg-purple-50 text-brand-purple font-bold text-sm">
            {resumes.length}
          </span>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center">
          <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-brand-purple mx-auto mb-4" />

          <p className="text-sm text-gray-500">
            Loading your resumes...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && errorMsg && (
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center">
          <p className="text-red-600 text-sm mb-4">
            {errorMsg}
          </p>

          <button
            onClick={loadResumes}
            className="px-5 py-2.5 rounded-lg bg-brand-purple text-white text-sm font-bold hover:opacity-90"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !errorMsg && resumes.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center text-brand-purple text-2xl">
            📄
          </div>

          <h2 className="text-lg font-bold text-gray-800 mb-2">
            No resumes found
          </h2>

          <p className="text-sm text-gray-500">
            Your uploaded resumes will appear here after successful PDF upload.
          </p>
        </div>
      )}

      {/* Resume Table */}
      {!isLoading && !errorMsg && resumes.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[850px]">

              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">

                  <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-20">
                    SL.
                  </th>

                  <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Template Name
                  </th>

                  <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Resume Name
                  </th>

                  <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>

                  <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {currentResumes.map((cv, index) => (
                  <tr
                    key={cv.id}
                    className="hover:bg-gray-50/70 transition-colors"
                  >

                    <td className="px-5 py-5 text-sm font-semibold text-gray-500">
                      {startIndex + index + 1}
                    </td>

                    <td className="px-5 py-5">
                      <span className="text-sm font-medium text-gray-700">
                        {cv.template_name || "Unknown template"}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 shrink-0 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">

                          <svg
                            width="21"
                            height="21"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <path d="M14 2v6h6" />
                            <path d="M8 13h8M8 17h8" />
                          </svg>

                        </div>

                        <div className="min-w-0">

                          <p className="text-sm font-bold text-gray-800 truncate max-w-[220px]">
                            {cv.title || cv.file_name || `Resume #${cv.id}`}
                          </p>

                          <p className="text-xs text-gray-400 mt-1 truncate max-w-[220px]">
                            {cv.file_name || `CV-${cv.id}.pdf`}
                          </p>

                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-5 text-sm text-gray-600 whitespace-nowrap">
                      {formatDate(cv.created_at || cv.uploaded_at)}
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center justify-center gap-2">

                        <button
                          onClick={() => handleDownload(cv)}
                          disabled={downloadingId !== null}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-purple text-white text-xs font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Download PDF"
                        >

                          {downloadingId === cv.id ? (
                            <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                          ) : (
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          )}

                          {downloadingId === cv.id
                            ? "Downloading"
                            : "Download"}

                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-gray-100 bg-gray-50/50">

            <p className="text-xs text-gray-500">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, resumes.length)} of{" "}
              {resumes.length} resumes
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-2">

                <button
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPage(index + 1)}
                    aria-current={currentPage === index + 1 ? "page" : undefined}
                    className={`w-9 h-9 rounded-lg text-sm font-semibold ${currentPage === index + 1
                        ? "bg-brand-purple text-white"
                        : "border border-gray-200 text-gray-600 hover:bg-white"
                      }`}
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white"
                >
                  Next
                </button>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
