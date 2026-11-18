"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchClient } from "@/lib/apiClient";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Quick frontend validation
    if (password !== confirmPassword) {
      return setErrorMsg("Passwords do not match");
    }

    setIsLoading(true);
    try {
      const res = await fetchClient<any>('accounts/signup/', {
        method: 'POST',
        body: JSON.stringify({
          full_name: name,
          email: email,
          password: password,
          confirm_password: confirmPassword
        })
      });

      // Persist tokens and user info
      localStorage.setItem('access_token', res.token.access);
      localStorage.setItem('refresh_token', res.token.refresh);
      localStorage.setItem('user_full_name', res.user?.full_name ?? name);
      localStorage.setItem('user_email', res.user?.email ?? email);
      localStorage.setItem('user_role', res.user?.role ?? 'user');
      localStorage.setItem('isLoggedIn', 'true');

      // Set session cookie so middleware can protect routes
      document.cookie = `auth_session=1; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      document.cookie = `role_session=${res.user?.role ?? 'user'}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

      window.dispatchEvent(new Event("auth-change"));

      // Redirect to templates dashboard after successful signup
      router.push("/dashboard/templates");
    } catch (err: any) {
      // Handle Django validation errors (like "Email already exists")
      setErrorMsg(err.message || "Failed to create account.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetchClient<any>(
        "accounts/google/login/",
        {
          method: "POST",
          body: JSON.stringify({ credential }),
        },
        true
      );

      localStorage.setItem("access_token", res.token.access);
      localStorage.setItem("refresh_token", res.token.refresh);
      localStorage.setItem("user_role", res.user.role);
      localStorage.setItem("user_full_name", res.user.full_name);
      localStorage.setItem("user_email", res.user.email);
      localStorage.setItem("isLoggedIn", "true");

      document.cookie = `auth_session=1; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      document.cookie = `role_session=${res.user.role}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      window.dispatchEvent(new Event("auth-change"));

      setTimeout(() => {
        if (res.user.role === "admin") {
          router.push("/admin");
        } else if (res.redirect_url && res.redirect_url !== "/" && res.redirect_url !== "/dashboard") {
          router.push(res.redirect_url);
        } else {
          router.push("/dashboard/templates");
        }
      }, 500);
    } catch (err: any) {
      setErrorMsg(err.message || "Google sign-up failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 text-center lg:text-left">
        <h2 className="text-3xl font-extrabold text-brand-charcoal mb-2 tracking-tight">Create an account</h2>
        <p className="text-gray-500 text-sm">Join Aynemra to start building your professional resume.</p>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="mb-4 p-2.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold text-center">
          {errorMsg}
        </div>
      )}

      {/* OAuth Buttons */}
      <div className="flex flex-col gap-2.5 mb-5">
        <GoogleSignInButton
          onCredential={handleGoogleCredential}
          onError={(msg) => setErrorMsg(msg)}
          text="signup_with"
          disabled={isLoading}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
            <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
              <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z" />
              <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z" />
              <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z" />
              <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z" />
            </g>
          </svg>
          Sign up with Google
        </GoogleSignInButton>
      </div>

      <div className="relative flex items-center mb-5">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-medium uppercase tracking-wider">Or register with email</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <form onSubmit={handleSignup} className="space-y-3">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm placeholder:text-gray-400"
            placeholder="John Doe"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm placeholder:text-gray-400"
            placeholder="you@company.com"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm placeholder:text-gray-400 pr-12"
              placeholder="Create a password (min. 8 chars)"
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
              )}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm placeholder:text-gray-400 pr-12"
              placeholder="Confirm your password"
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showConfirmPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-brand-green hover:bg-brand-green-hover text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg mt-3 disabled:opacity-50"
        >
          {isLoading ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-600 mt-6">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-brand-green hover:text-brand-green-hover transition-colors">
          Log in
        </Link>
      </p>
    </div>
  );
}
