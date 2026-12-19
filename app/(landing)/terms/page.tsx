import React from "react";

export const metadata = {
  title: "Terms of Service | Aynemra",
  description: "Terms of Service for Aynemra Resume Builder",
};

export default function TermsOfService() {
  return (
    <div className="pt-32 pb-24 px-6 sm:px-8 max-w-4xl mx-auto font-sans text-brand-charcoal">
      <h1 className="text-4xl font-extrabold mb-8 tracking-tight font-heading">Terms of Service</h1>
      <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <section className="space-y-4 mt-8">
          <h2 className="text-2xl font-bold text-brand-charcoal">1. Acceptance of Terms</h2>
          <p>
            By accessing and using Aynemra, you accept and agree to be bound by the terms and provision of this agreement. 
            In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">2. Provision of Services</h2>
          <p>
            Aynemra is constantly innovating in order to provide the best possible experience for its users. You acknowledge and agree that the form and nature of the services which Aynemra provides may change from time to time without prior notice to you.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">3. User Responsibilities</h2>
          <p>
            In order to access certain Services, you may be required to provide information about yourself (such as identification or contact details) as part of the registration process for the Service, or as part of your continued use of the Services. You agree that any registration information you give to Aynemra will always be accurate, correct and up to date.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">4. Intellectual Property</h2>
          <p>
            You acknowledge and agree that Aynemra (or Aynemra&apos;s licensors) own all legal right, title and interest in and to the Services, including any intellectual property rights which subsist in the Services (whether those rights happen to be registered or not, and wherever in the world those rights may exist).
          </p>
        </section>
        
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-brand-charcoal">5. Limitation of Liability</h2>
          <p>
            Subject to overall provision above, you expressly understand and agree that Aynemra, its subsidiaries and affiliates, and its licensors shall not be liable to you for any direct, indirect, incidental, special consequential or exemplary damages which may be incurred by you, however caused and under any theory of liability.
          </p>
        </section>
      </div>
    </div>
  );
}
