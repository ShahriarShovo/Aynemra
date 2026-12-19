"use client";
import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fetchClient } from "@/lib/apiClient";

export default function ConfirmPasswordResetPage() {
  const params = useParams();
  const router = useRouter();

  // Extract from URL: e.g. /password-reset/confirm/MQ/abc123token
  const uidb64 = params.uidb64 as string;
  const token = params.token as string;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword !== confirmPassword) {
      return setErrorMsg("Passwords do not match.");
    }

    if (!uidb64 || !token) {
      return setErrorMsg("Invalid reset link. Missing token or UID.");
    }

    setIsLoading(true);
    try {
      await fetchClient(`accounts/password_reset/confirm/${uidb64}/${token}/`, {
        method: "POST",
        body: JSON.stringify({
          new_password: newPassword,
          confirm_password: confirmPassword
        }),
      });

      setIsSuccess(true);

      // Clear any existing tokens to force a fresh login
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_email");
      localStorage.removeItem("user_role");
      localStorage.removeItem("user_full_name");
      document.cookie = "auth_session=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "role_session=; path=/; max-age=0; SameSite=Lax";

      // Automatically redirect to login after 3 seconds
      setTimeout(() => {
        router.push("/login");
      }, 3000);

    } catch (error: unknown) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Failed to reset password. The link may be expired or invalid."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="animate-in zoom-in duration-500 text-center">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
        </div>
        <h2 className="text-2xl font-extrabold text-brand-charcoal mb-2">Password Reset!</h2>
        <p className="text-gray-500 text-sm mb-6">
          Your password has been successfully reset. Redirecting you to login...
        </p>
        <Link href="/login" className="inline-block bg-brand-charcoal hover:bg-black text-white font-bold py-3 px-8 rounded-xl transition-all shadow-md">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 text-center lg:text-left">
        <h2 className="text-3xl font-extrabold text-brand-charcoal mb-2 tracking-tight">Set new password</h2>
        <p className="text-gray-500 text-sm">Please enter your new password below.</p>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-medium leading-relaxed flex items-start gap-2.5">
          <svg className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div className="flex-1">{errorMsg}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm placeholder:text-gray-400"
            placeholder="••••••••"
            required
            minLength={8}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm placeholder:text-gray-400"
            placeholder="••••••••"
            required
            minLength={8}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-brand-purple hover:bg-brand-purple-dark text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg mt-2 disabled:opacity-50"
        >
          {isLoading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
}