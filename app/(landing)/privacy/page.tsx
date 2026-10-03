import React from "react";

export const metadata = {
  title: "Privacy Policy | Aynemra",
  description: "Privacy Policy for Aynemra Resume Builder",
};

export default function PrivacyPolicy() {
  return (
    <div className="pt-32 pb-24 px-6 sm:px-8 max-w-4xl mx-auto font-sans text-brand-charcoal">
      <h1 className="text-4xl font-extrabold mb-8 tracking-tight font-heading">Privacy Policy</h1>
      <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <section className="space-y-4 mt-8">
          <h2 className="text-2xl font-bold text-brand-charcoal">1. Introduction</h2>
          <p>
            Welcome to Aynemra. We respect your privacy and are committed to protecting your personal data. 
            This privacy policy will inform you as to how we look after your personal data when you visit our 
            website and tell you about your privacy rights.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">2. The Data We Collect</h2>
          <p>
            We may collect, use, store and transfer different kinds of personal data about you, including:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Identity Data:</strong> includes first name, last name, username or similar identifier.</li>
            <li><strong>Contact Data:</strong> includes email address and telephone numbers.</li>
            <li><strong>Document Data:</strong> includes the resume contents, work experience, and education history you input into our builder.</li>
            <li><strong>Technical Data:</strong> includes internet protocol (IP) address, your login data, browser type and version.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">3. How We Use Your Data</h2>
          <p>
            We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Where we need to perform the contract we are about to enter into or have entered into with you (e.g., generating your resume).</li>
            <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
            <li>Where we need to comply with a legal obligation.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">4. Data Security</h2>
          <p>
            We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way, altered, or disclosed.
          </p>
        </section>
        
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">5. Contact Us</h2>
          <p>
            If you have any questions about this privacy policy or our privacy practices, please contact us at support@aynemra.com.
          </p>
        </section>
      </div>
    </div>
  );
}
