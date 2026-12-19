"use client";
import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchClient, setSessionCookies } from "@/lib/apiClient";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

interface LoginResponse {
  token: {
    access: string;
    refresh: string;
  };
  user: {
    role: string;
    full_name: string;
    email: string;
  };
  redirect_url?: string;
}

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSignIn = async (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setLoginMessage(null);
    setIsLoading(true);

    // try {
    //   localStorage.removeItem('access_token');
    //   localStorage.removeItem('refresh_token');
    //   localStorage.removeItem('isLoggedIn');
    //   document.cookie = 'auth_session=; path=/; max-age=0; SameSite=Lax';
    //   document.cookie = 'role_session=; path=/; max-age=0; SameSite=Lax';
    // } catch { }

    try {
      // skipRefresh = true because this is a login attempt
      const res = await fetchClient<LoginResponse>(
        'accounts/login/',
        {
          method: 'POST',
          body: JSON.stringify({ email: email.trim(), password: password.trim() }),
          headers: { Authorization: 'none' },  // don't send any existing token during login
        },
        true  // ✅ skipRefresh = true
      );

      // 2. Persist tokens and user info in localStorage
      localStorage.setItem('access_token', res.token.access);
      localStorage.setItem('refresh_token', res.token.refresh);
      localStorage.setItem('user_role', res.user.role);
      localStorage.setItem('user_full_name', res.user.full_name);
      localStorage.setItem('user_email', res.user.email ?? email.trim());
      localStorage.setItem('isLoggedIn', 'true');

      // 3. Set lightweight session cookies (current host + .aynemra.site in production).
      setSessionCookies(res.user.role);

      window.dispatchEvent(new Event("auth-change"));
      setLoginMessage("Login successful! Redirecting...");

      // 4. Redirect to the originally requested page or role-based default
      setTimeout(() => {
        const next = searchParams.get('next');
        if (next && next !== '/dashboard') {
          router.push(next);
        } else if (res.user.role === 'admin') {
          router.push("/admin");
        } else {
          router.push("/dashboard/templates");
        }
      }, 500);

    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Invalid email or password."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setErrorMsg(null);
    setLoginMessage(null);
    setIsLoading(true);

    try {
      // skipRefresh = true because this is a login attempt
      const res = await fetchClient<LoginResponse>(
        "accounts/google/login/",
        {
          method: "POST",
          body: JSON.stringify({ credential }),
          headers: { Authorization: 'none' },
        },
        true
      );

      // Save tokens exactly like email/password login
      localStorage.setItem("access_token", res.token.access);
      localStorage.setItem("refresh_token", res.token.refresh);
      localStorage.setItem("user_role", res.user.role);
      localStorage.setItem("user_full_name", res.user.full_name);
      localStorage.setItem("user_email", res.user.email);
      localStorage.setItem("isLoggedIn", "true");

      setSessionCookies(res.user.role);
      window.dispatchEvent(new Event("auth-change"));
      setLoginMessage("Google login successful! Redirecting...");

      // Handle Redirect (Backend `redirect_url` > Role > Default)
      setTimeout(() => {
        const next = searchParams.get("next");
        if (next && next !== '/dashboard') {
          router.push(next);
        } else if (res.user.role === "admin") {
          router.push("/admin");
        } else if (res.redirect_url && res.redirect_url !== "/" && res.redirect_url !== "/dashboard") {
          router.push(res.redirect_url);
        } else {
          router.push("/dashboard/templates");
        }
      }, 500);

    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Google sign-in failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 text-center lg:text-left">
        <h2 className="text-3xl font-extrabold text-brand-charcoal mb-2 tracking-tight">Welcome back</h2>
        <p className="text-gray-500 text-sm">Please enter your details to sign in.</p>
      </div>

      {/* Success Message */}
      {loginMessage && (
        <div className="mb-4 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold text-center">
          {loginMessage}
        </div>
      )}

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
          text="signin_with"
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
          Log in with Google
        </GoogleSignInButton>
      </div>

      <div className="relative flex items-center mb-5">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-medium uppercase tracking-wider">Or login with email</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <form onSubmit={handleSignIn} className="space-y-3.5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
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
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-sm font-semibold text-gray-700">Password</label>
            <Link href="/forgot-password" className="text-sm font-semibold text-brand-purple hover:text-brand-purple-dark transition-colors">Forgot password?</Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all text-sm placeholder:text-gray-400 pr-12"
              placeholder="••••••••"
              required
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

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-brand-charcoal hover:bg-black text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg mt-2 disabled:opacity-50"
        >
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-600 mt-6">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-bold text-brand-purple hover:text-brand-purple-dark transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[400px] flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-purple border-t-transparent rounded-full animate-spin" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
