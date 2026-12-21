
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/apiClient";

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [userName, setUserName] = useState("User");
  const [userEmail, setUserEmail] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncUser = () => {
      setUserName(localStorage.getItem("user_full_name") || "User");
      setUserEmail(localStorage.getItem("user_email") || "");
    };

    syncUser();
    window.addEventListener("auth-change", syncUser);

    return () => window.removeEventListener("auth-change", syncUser);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close dropdown with Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    await logout();
  };

  const navLinks = [
    { name: "Templates", href: "/dashboard/templates" },
    { name: "My Resume", href: "/dashboard" },
    { name: "Settings", href: "/dashboard/settings" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-16 items-center justify-between gap-3">

            {/* Left: Logo + Navigation */}
            <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-8">

              {/* Logo */}
              <Link
                href="/dashboard/templates"
                className="flex shrink-0 items-center gap-2 text-xl font-extrabold font-heading text-brand-charcoal no-underline"
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-brand-green"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>

                <span>
                  Aynem<span className="text-brand-purple">ra</span>
                </span>
              </Link>

              {/* Navigation */}
              <div className="min-w-0 flex-1 overflow-x-auto scrollbar-hide">
                <div className="grid w-[264px] grid-cols-3 sm:w-[348px]">
                  {navLinks.map((link) => {
                    const isActive =
                      link.href === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname === link.href ||
                          pathname.startsWith(`${link.href}/`);

                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        className={`flex h-16 w-full items-center justify-center whitespace-nowrap text-sm font-semibold transition-colors duration-200 ${
                          isActive
                            ? "text-brand-green drop-shadow-[0_1px_1px_rgba(22,163,74,0.25)]"
                            : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        {link.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Profile */}
            <div className="flex shrink-0 items-center">
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen((prev) => !prev)}
                  aria-expanded={isProfileOpen}
                  aria-label="Open profile menu"
                  className="flex items-center gap-2 rounded-full border border-gray-200 bg-white p-1 transition-colors duration-200 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 sm:gap-2.5 sm:pr-3"
                >
                  {/* Avatar */}
                  <span className="flex h-9 w-9 shrink-0 select-none items-center justify-center rounded-full bg-gradient-to-br from-brand-green to-emerald-600 text-xs font-bold text-white">
                    {getInitials(userName)}
                  </span>

                  {/* Name */}
                  <span className="hidden max-w-[120px] truncate text-sm font-semibold text-gray-700 sm:block">
                    {userName}
                  </span>

                  {/* Chevron */}
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`hidden text-gray-400 transition-transform duration-200 sm:block ${
                      isProfileOpen ? "rotate-180" : ""
                    }`}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {/* Profile Dropdown */}
                {isProfileOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2.5 w-[min(280px,calc(100vw-24px))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_8px_25px_rgba(0,0,0,0.12)] animate-in fade-in slide-in-from-top-2 duration-200">

                    {/* User Information */}
                    <div className="border-b border-gray-200 bg-gray-50 px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-green to-emerald-600 text-sm font-bold text-white">
                          {getInitials(userName)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-gray-900">
                            {userName}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {userEmail || "Welcome to Aynemra"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Account Settings */}
                    <div className="p-2">
                      <Link
                        href="/dashboard/settings"
                        onClick={() => setIsProfileOpen(false)}
                        className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-purple-50 hover:text-brand-purple"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition-colors group-hover:bg-purple-100 group-hover:text-brand-purple">
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="8" r="3" />
                            <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
                          </svg>
                        </span>

                        <span>Account Settings</span>
                      </Link>
                    </div>

                    <div className="border-t border-gray-100" />

                    {/* Sign Out */}
                    <div className="p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50">
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M10 17l5-5-5-5" />
                            <path d="M15 12H3" />
                            <path d="M12 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
                          </svg>
                        </span>

                        {isLoggingOut ? "Signing out…" : "Sign out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
