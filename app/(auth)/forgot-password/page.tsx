
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { fetchClient } from "@/lib/apiClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      await fetchClient("accounts/password_reset/request/", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });

      setIsSubmitted(true);
    } catch (error: unknown) {
      // Display backend error if available.
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 text-center lg:text-left">
        <h2 className="text-3xl font-extrabold text-brand-charcoal mb-2 tracking-tight">
          Reset password
        </h2>

        <p className="text-gray-500 text-sm">
          Enter your email address and we&apos;ll send you a link to reset your password.
        </p>
      </div>

      {!isSubmitted ? (
        <form onSubmit={handleSubmit} className="space-y-4">

          {errorMsg && (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold text-center">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-sm placeholder:text-gray-400"
              placeholder="you@company.com"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg mt-2 disabled:opacity-50"
          >
            {isLoading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      ) : (
        <div className="bg-teal-50 border border-teal-100 rounded-2xl p-6 text-center animate-in fade-in zoom-in duration-500">

          <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>

          <h3 className="text-teal-900 font-bold text-lg mb-2">
            Check your inbox
          </h3>

          <p className="text-teal-800/80 text-sm mb-6">
            If an account exists for{" "}
            <span className="font-semibold">{email}</span>, we&apos;ve sent a password reset link.
          </p>

          <button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setErrorMsg(null);
            }}
            className="text-sm font-bold text-teal-600 hover:text-teal-700 transition-colors"
          >
            Try another email
          </button>
        </div>
      )}

      <p className="text-center text-sm text-gray-600 mt-6">
        <Link
          href="/login"
          className="font-bold text-gray-900 hover:text-black transition-colors flex items-center justify-center gap-2"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>

          Back to login
        </Link>
      </p>
    </div>
  );
}
