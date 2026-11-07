"use client";
import React, { useState, useEffect } from "react";
import { fetchClient } from "@/lib/apiClient";

const SaveIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

  // State for the General form
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // State for Email Change
  const [newEmail, setNewEmail] = useState("");
  const [isRequestingEmail, setIsRequestingEmail] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // State for Password Change
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordStatusMsg, setPasswordStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Fetch current profile data on load
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await fetchClient<any>("accounts/profile/");
        setFullName(data.full_name || "");
        setEmail(data.email || "");
      } catch (error) {
        console.error("Failed to load profile from API, using localStorage fallback.", error);
        // FALLBACK: If API fails (like CORS), grab data from localStorage so UI doesn't break
        const cachedName = localStorage.getItem("user_full_name");
        const cachedEmail = localStorage.getItem("user_email");
        if (cachedName) setFullName(cachedName);
        if (cachedEmail) setEmail(cachedEmail);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Handle saving the full name
  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMsg(null);

    try {
      // PATCH request to update full name
      await fetchClient("accounts/update_full_name/", {
        method: "PATCH",
        body: JSON.stringify({ full_name: fullName }),
      });

      // Update localStorage so other pages (like Dashboard) show the new name
      localStorage.setItem("user_full_name", fullName);

      setStatusMsg({ type: "success", text: "Profile updated successfully!" });

      // Dispatch event so headers/sidebars can update immediately if they listen
      window.dispatchEvent(new Event("auth-change"));

    } catch (error: any) {
      setStatusMsg({ type: "error", text: error.message || "Failed to update profile." });
    } finally {
      setIsSaving(false);
    }
  };

    // Handle Email Change Request
  const handleEmailChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRequestingEmail(true);
    setEmailStatusMsg(null);

    try {
      // UPDATED: Changed endpoint to match new Swagger
      await fetchClient("accounts/email/change/request/", {
        method: "POST",
        body: JSON.stringify({ new_email: newEmail }),
      });

      setEmailStatusMsg({
        type: "success",
        text: `Verification link sent to ${newEmail}. Please check your inbox.`
      });
      setNewEmail(""); // clear input on success
    } catch (error: any) {
      setEmailStatusMsg({ type: "error", text: error.message || "Failed to request email change." });
    } finally {
      setIsRequestingEmail(false);
    }
  };

  // Handle Password Change
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatusMsg(null);

    if (newPassword !== confirmPassword) {
      return setPasswordStatusMsg({ type: "error", text: "New passwords do not match." });
    }

    setIsUpdatingPassword(true);
    try {
      await fetchClient("accounts/change_password/", {
        method: "POST",
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
          confirm_password: confirmPassword
        }),
      });

      setPasswordStatusMsg({ type: "success", text: "Password updated successfully!" });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setPasswordStatusMsg({ type: "error", text: error.message || "Failed to update password. Check your current password." });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Generate a dynamic avatar based on the user's name
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || "User")}&background=6B46C1&color=fff&size=128`;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      {/* Header Section */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-brand-charcoal tracking-tight mb-2 font-heading">Account Settings</h1>
        <p className="text-gray-500 text-sm">Manage your personal information, security, and notification preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">

        {/* Sidebar Nav */}
        <div className="w-full md:w-64 flex-shrink-0">
          <nav className="flex md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0">
            {[
              { id: "general", label: "General Info", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg> },
              { id: "security", label: "Security", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg> },
              { id: "notifications", label: "Notifications", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setStatusMsg(null); // clear messages on tab switch
                }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                  ? "bg-brand-purple text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100"
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-grow">
          {activeTab === "general" && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in">
              <div className="p-6 sm:p-8 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Personal Information</h2>

                {/* Status Message */}
                {statusMsg && (
                  <div className={`mb-6 p-3 rounded-xl text-sm font-semibold border ${statusMsg.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-800"
                    }`}>
                    {statusMsg.text}
                  </div>
                )}

                {/* Avatar upload */}
                <div className="flex items-center gap-6 mb-8">
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover border-4 border-gray-50 shadow-sm"
                  />
                  <div>
                    <button className="bg-white border border-gray-300 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm mb-2 shadow-sm">
                      Upload Photo
                    </button>
                    <p className="text-xs text-gray-400">JPG, GIF or PNG. Max size of 2MB.</p>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSaveGeneral} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-gray-700">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={isLoading ? "Loading..." : "Enter your full name"}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all text-sm"
                    />
                  </div>

                  {/* Change Email Section */}
                  <div className="space-y-2 sm:col-span-2 p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <label className="text-sm font-semibold text-gray-700">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm bg-gray-100 text-gray-500 mb-2"
                    />

                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="Enter new email address"
                        className="flex-grow px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleEmailChangeRequest}
                        disabled={isRequestingEmail || !newEmail}
                        className="bg-brand-purple hover:bg-brand-purple-dark text-white font-bold py-2.5 px-4 rounded-xl transition-all shadow-md disabled:opacity-50 text-sm whitespace-nowrap"
                      >
                        {isRequestingEmail ? "Sending..." : "Request Change"}
                      </button>
                    </div>

                    {emailStatusMsg && (
                      <p className={`text-xs font-semibold mt-2 ${emailStatusMsg.type === "success" ? "text-emerald-600" : "text-red-600"}`}>
                        {emailStatusMsg.text}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Phone Number (Optional)</label>
                    <input type="tel" placeholder="+1 (555) 000-0000" className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all text-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Location</label>
                    <input type="text" placeholder="San Francisco, CA" className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all text-sm" />
                  </div>

                  <div className="sm:col-span-2 flex justify-end mt-4">
                    <button
                      type="submit"
                      disabled={isSaving || isLoading}
                      className="bg-brand-green hover:bg-brand-green-hover text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <SaveIcon /> {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in">
              <div className="p-6 sm:p-8 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Update Password</h2>

                {passwordStatusMsg && (
                  <div className={`mb-6 p-3 max-w-md rounded-xl text-sm font-semibold border ${passwordStatusMsg.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"}`}>
                    {passwordStatusMsg.text}
                  </div>
                )}

                <form onSubmit={handlePasswordChange} className="space-y-5 max-w-md">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Current Password</label>
                    <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} placeholder="••••••••" required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all text-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">New Password</label>
                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all text-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Confirm New Password</label>
                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all text-sm" />
                  </div>

                  <div className="pt-2">
                    <button type="submit" disabled={isUpdatingPassword} className="bg-brand-green hover:bg-brand-green-hover text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-md flex items-center gap-2 disabled:opacity-50">
                      <SaveIcon /> {isUpdatingPassword ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in">
              <div className="p-6 sm:p-8 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Email Preferences</h2>
                <div className="space-y-6">
                  {[
                    { title: "Product Updates", desc: "Receive news about the latest features and updates." },
                    { title: "Resume Tips", desc: "Weekly expert advice on how to improve your resume." },
                    { title: "Marketing & Promos", desc: "Special offers and discounts on premium templates." }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-gray-800 text-sm mb-1">{item.title}</h4>
                        <p className="text-xs text-gray-500">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                        <input type="checkbox" className="sr-only peer" defaultChecked={idx === 0} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-purple/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-purple"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 p-6 px-8 flex justify-end">
                <button className="bg-brand-green hover:bg-brand-green-hover text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-md flex items-center gap-2">
                  <SaveIcon /> Save Preferences
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
