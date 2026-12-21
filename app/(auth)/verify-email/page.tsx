"use client";
import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { fetchClient } from "@/lib/apiClient";

function VerifyEmailContent() {
  const searchParams = useSearchParams();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your new email address...");

  useEffect(() => {
    const verifyEmail = async () => {
      // Backend now only requires the token
      const token = searchParams.get("token");

      if (!token) {
        setStatus("error");
        setMessage("Invalid verification link. Missing token.");
        return;
      }

      try {
        // UPDATED: POST request to the new endpoint with token in the body
        await fetchClient("accounts/email/change/verify/", {
          method: "POST",
          body: JSON.stringify({ token }),
        });

        setStatus("success");
        setMessage("Your email has been successfully updated! You can now use your new email address.");

        // Optional: Update local storage if you have a cached email
        // localStorage.removeItem("user_email"); 

      } catch (error: unknown) {
        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "Verification failed. The link may have expired or been used already."
        );
      }
    };

    // Only run if we have searchParams ready
    if (searchParams) {
      verifyEmail();
    }
  }, [searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl text-center">

        {status === "loading" && (
          <div className="animate-pulse flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mb-6"></div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Verifying Email</h2>
            <p className="text-gray-500 text-sm">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            </div>
            <h2 className="text-2xl font-extrabold text-brand-charcoal mb-2">Success!</h2>
            <p className="text-gray-600 text-sm mb-6">{message}</p>
            <Link href="/dashboard/templates" className="w-full bg-brand-green hover:bg-brand-green-hover text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md">
              Go to Dashboard
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </div>
            <h2 className="text-2xl font-extrabold text-brand-charcoal mb-2">Verification Failed</h2>
            <p className="text-red-500 text-sm mb-6">{message}</p>
            <Link href="/dashboard/settings" className="w-full bg-gray-800 hover:bg-black text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md">
              Back to Settings
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}