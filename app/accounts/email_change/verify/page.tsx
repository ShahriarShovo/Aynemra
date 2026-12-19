"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fetchClient } from "@/lib/apiClient";
interface VerificationResult {
  message?: string;
  email?: string;
}

function VerifyEmailChangeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your new email address...");
  const [updatedEmail, setUpdatedEmail] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const token = searchParams?.get("token");

    let isMounted = true;

    const verifyToken = async () => {
      if (!token) {
        if (!isMounted) return;

        setStatus("error");
        setMessage(
          "Verification token is missing from the link. Please open the link sent to your email."
        );
        return;
      }

      try {
        const res = await fetchClient<VerificationResult>(
          "accounts/email/change/verify/",
          {
            method: "POST",
            body: JSON.stringify({ token }),
            headers: { Authorization: "none" },
          },
          true
        );

        if (!isMounted) return;

        setStatus("success");

        const newEmail = res?.email || null;

        if (newEmail) {
          setUpdatedEmail(newEmail);

          try {
            localStorage.setItem("user_email", newEmail);
            window.dispatchEvent(new Event("auth-change"));
          } catch {
            // Ignore storage errors
          }
        }

        setMessage(
          res?.message || "Your email has been successfully updated!"
        );
      } catch (error: unknown) {
        if (!isMounted) return;

        setStatus("error");

        setMessage(
          error instanceof Error
            ? error.message
            : "Verification failed. The link may have expired (links expire in 15 minutes) or has already been used."
        );
      }
    };

    verifyToken();

    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  // Countdown timer on success
  useEffect(() => {
    if (status !== "success") return;
    if (countdown <= 0) {
      const hasAuth = typeof window !== "undefined" && !!localStorage.getItem("access_token");
      router.push(hasAuth ? "/dashboard/settings" : "/login");
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, countdown, router]);

  const isLoggedIn = typeof window !== "undefined" && !!localStorage.getItem("access_token");

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50/80 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-gray-100 text-center animate-in fade-in zoom-in duration-300">
        {status === "loading" && (
          <div className="flex flex-col items-center py-4">
            <div className="w-14 h-14 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mb-6"></div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying New Email</h2>
            <p className="text-gray-500 text-sm leading-relaxed max-w-sm">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-5 shadow-sm">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-extrabold text-brand-charcoal mb-2">Email Verified!</h2>
            <p className="text-gray-600 text-sm mb-3">{message}</p>
            {updatedEmail && (
              <div className="mb-6 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 break-all">
                {updatedEmail}
              </div>
            )}
            <p className="text-xs text-gray-400 mb-6">
              Redirecting you in <span className="font-bold text-brand-purple">{countdown}</span> seconds...
            </p>
            <Link
              href={isLoggedIn ? "/dashboard/settings" : "/login"}
              className="w-full inline-flex items-center justify-center bg-brand-purple hover:bg-brand-purple-dark text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md hover:shadow-lg text-sm"
            >
              {isLoggedIn ? "Go to Account Settings" : "Proceed to Login"}
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-5 shadow-sm">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2 className="text-2xl font-extrabold text-brand-charcoal mb-2">Verification Failed</h2>
            <div className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-medium leading-relaxed text-left w-full">
              {message}
            </div>
            <div className="flex flex-col gap-2.5 w-full">
              <Link
                href="/dashboard/settings"
                className="w-full inline-flex items-center justify-center bg-brand-charcoal hover:bg-black text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md text-sm"
              >
                Back to Settings
              </Link>
              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 px-6 rounded-xl transition-all text-xs"
              >
                Go to Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailChangePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50/80 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-gray-100 text-center">
            <div className="w-14 h-14 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500 text-sm font-medium">Loading verification...</p>
          </div>
        </div>
      }
    >
      <VerifyEmailChangeContent />
    </Suspense>
  );
}

