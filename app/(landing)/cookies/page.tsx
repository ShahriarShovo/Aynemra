import React from "react";

export const metadata = {
  title: "Cookie Policy | Aynemra",
  description: "Cookie Policy and Preferences for Aynemra Resume Builder",
};

export default function CookiePolicy() {
  return (
    <div className="pt-32 pb-24 px-6 sm:px-8 max-w-4xl mx-auto font-sans text-brand-charcoal">
      <h1 className="text-4xl font-extrabold mb-8 tracking-tight font-heading">Cookie Preferences</h1>
      <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <section className="space-y-4 mt-8">
          <h2 className="text-2xl font-bold text-brand-charcoal">1. What are cookies?</h2>
          <p>
            Cookies are simple text files that are stored on your computer or mobile device by a website&apos;s server. 
            Each cookie is unique to your web browser. It will contain some anonymous information such as a unique 
            identifier, website&apos;s domain name, and some digits and numbers.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">2. How we use cookies</h2>
          <p>
            We use cookies to enhance your browsing experience, serve personalized ads or content, and analyze our traffic. 
            Specifically, we use cookies to:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Keep you signed in to your account.</li>
            <li>Remember your preferences and settings.</li>
            <li>Understand how you use our application to improve our services.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">3. Managing your preferences</h2>
          <p>
            You can choose to accept or decline cookies. Most web browsers automatically accept cookies, but you can usually modify your browser setting to decline cookies if you prefer. However, if you disable cookies, you may not be able to use the full functionality of our website (such as staying logged in).
          </p>
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mt-6 flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="font-bold text-brand-charcoal">Essential Cookies</p>
              <p className="text-sm text-gray-500">Required for the site to function properly.</p>
            </div>
            <button className="px-4 py-2 bg-gray-200 text-gray-500 rounded-md font-semibold cursor-not-allowed" disabled>Always Active</button>
          </div>
        </section>

      </div>
    </div>
  );
}
