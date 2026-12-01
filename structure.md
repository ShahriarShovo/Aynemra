# CV Builder Project Structure

This project is a Next.js resume/CV builder application for creating, customizing, previewing, and exporting professional resumes. It combines public marketing landing pages, comprehensive JWT/OAuth authentication flows, an authenticated user dashboard, a single-page admin operations center, and a multi-template resume builder with live ATS preview and PDF generation.

---

## 1. Project Overview

- **Framework**: Next.js 16 (App Router, Turbopack enabled)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS
- **UI Runtime**: React 19
- **Core Architecture & Capabilities**:
  - **Marketing & Landing**: Conversion-focused landing page with live template previews, testimonials, FAQ, pricing cards in USD (`$`), and responsive navbar.
  - **Authentication & Security**:
    - JWT authentication with automatic silent token refresh and refresh token rotation.
    - Google One-Tap / OAuth integration.
    - Password recovery request and reset confirmation (`/password-reset/confirm/[uidb64]/[token]`).
    - Email change request and token verification (`/accounts/email_change/verify`).
    - Route protection & role-based redirection via root [middleware.ts](file:///e:/cvbuilder/middleware.ts).
    - Robust recursive error formatting (`formatApiError`) eliminating `[object Object]` responses.
  - **User Dashboard**:
    - Realigned 3-tab navigation: **Templates** (`/dashboard/templates`), **My Resume** (`/dashboard`), and **Settings** (`/dashboard/settings`).
    - Default post-login/post-signup landing on the Template Gallery.
    - Dynamic greeting (`Welcome, {userName}!`) pulling real user name from `accounts/profile/` and local storage.
    - High-fidelity portrait resume cards (`aspect-[1/1.2]`) preventing cropped previews.
    - Account settings with name editing, email change request, and integrated "Forgot Password" modal.
  - **Admin Operations Center**:
    - Unified single-page operational control center at `/admin`.
    - Live sync with backend store endpoints (`product/home/cv-templates/`, `product/cv-template-details/`).
    - Dedicated Template Display Names management modal with `(Not assigned)` indicators and frontend delete shield (preventing template record loss when names are deleted).
    - Live pricing controls, discount toggles, and visual template slot bindings.
  - **Interactive CV / Resume Builder**:
    - Multi-template interactive editor (`template-1`, `template-2`, `template-3`).
    - Top-left back navigation (`← Back to Templates` for authenticated users; `← Back to Home` for guests) with Aynemra brand logo.
    - Dual-condition authentication awareness (`access_token` and `isLoggedIn`) eliminating false guest warnings.
    - Live A4 layout pagination, custom section reordering, typography/color controls, and PDF generation.
  - **APIs & Payment Integration**:
    - Serverless PDF export via Playwright (`/api/export`).
    - SSLCommerz payment gateway integration with full callback routing (init, success, fail, cancel).

---

## 2. Complete Project Structure

```text
cvbuilder/
├── app/
│   ├── (auth)/
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── password-reset/
│   │   │   └── confirm/
│   │   │       └── [uidb64]/
│   │   │           └── [token]/
│   │   │               └── page.tsx
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   ├── verify-email/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   ├── billing/
│   │   │   │   └── page.tsx
│   │   │   ├── settings/
│   │   │   │   └── page.tsx
│   │   │   ├── templates/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (landing)/
│   │   ├── components/
│   │   │   ├── templates/
│   │   │   │   ├── Icons.tsx
│   │   │   │   ├── TemplateCard.tsx
│   │   │   │   └── template-data.ts
│   │   │   ├── CTA.tsx
│   │   │   ├── FAQ.tsx
│   │   │   ├── Features.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── HowItWorks.tsx
│   │   │   ├── LogoIcon.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── PricingAdvertisement.tsx
│   │   │   ├── Stats.tsx
│   │   │   ├── SupportSection.tsx
│   │   │   ├── Templates.tsx
│   │   │   └── Testimonials.tsx
│   │   ├── cookies/
│   │   │   └── page.tsx
│   │   ├── privacy/
│   │   │   └── page.tsx
│   │   ├── terms/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── accounts/
│   │   └── email_change/
│   │       └── verify/
│   │           └── page.tsx
│   ├── admin/
│   │   ├── api-docs/
│   │   │   └── page.tsx
│   │   ├── resumes/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   ├── subscriptions/
│   │   │   └── page.tsx
│   │   ├── support/
│   │   │   └── page.tsx
│   │   ├── template-names/
│   │   │   └── page.tsx
│   │   ├── templates/
│   │   │   └── page.tsx
│   │   ├── users/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── api/
│   │   ├── export/
│   │   │   └── route.ts
│   │   └── payment/
│   │       └── aamarpay/
│   │           ├── cancel/
│   │           │   └── route.ts
│   │           ├── fail/
│   │           │   └── route.ts
│   │           ├── init/
│   │           │   └── route.ts
│   │           └── success/
│   │               └── route.ts
│   ├── builder/
│   │   ├── 1/
│   │   │   ├── components/
│   │   │   │   ├── MainSections.tsx
│   │   │   │   ├── PreviewModalT1.tsx
│   │   │   │   ├── Primitives.tsx
│   │   │   │   ├── RearrangeModalT1.tsx
│   │   │   │   ├── ResumeCanvasT1.tsx
│   │   │   │   ├── SidebarSections.tsx
│   │   │   │   └── T1HeaderSettingsPanel.tsx
│   │   │   ├── defaults.ts
│   │   │   ├── page.tsx
│   │   │   └── types.ts
│   │   ├── 2/
│   │   │   ├── components/
│   │   │   │   ├── PreviewModalT2.tsx
│   │   │   │   ├── RearrangeModalT2.tsx
│   │   │   │   ├── ResumeCanvasT2.tsx
│   │   │   │   ├── T2Primitives.tsx
│   │   │   │   ├── T2SectionDivider.tsx
│   │   │   │   └── T2Sections.tsx
│   │   │   ├── defaults.ts
│   │   │   ├── page.tsx
│   │   │   └── types.ts
│   │   ├── 3/
│   │   │   ├── components/
│   │   │   │   ├── AddSectionModal.tsx
│   │   │   │   ├── AuthModal.tsx
│   │   │   │   ├── BuilderNavbar.tsx
│   │   │   │   ├── BuilderUI.tsx
│   │   │   │   ├── DatePickerModal.tsx
│   │   │   │   ├── DesignSidebar.tsx
│   │   │   │   ├── HeaderSettingsPanel.tsx
│   │   │   │   ├── PagedView.tsx
│   │   │   │   ├── pdfExport.ts
│   │   │   │   ├── PreviewModal.tsx
│   │   │   │   ├── RearrangeModal.tsx
│   │   │   │   ├── ResumeCanvas.tsx
│   │   │   │   ├── RightSidebar.tsx
│   │   │   │   └── SectionDivider.tsx
│   │   │   ├── defaults.ts
│   │   │   ├── page.tsx
│   │   │   └── types.ts
│   │   ├── components/
│   │   │   └── SignatureModal.tsx
│   │   ├── template-1/
│   │   │   ├── components/
│   │   │   │   ├── AddSectionModalT1.tsx
│   │   │   │   ├── MainSections.tsx
│   │   │   │   ├── PagedView.tsx
│   │   │   │   ├── PreviewModalT1.tsx
│   │   │   │   ├── Primitives.tsx
│   │   │   │   ├── RearrangeModalT1.tsx
│   │   │   │   ├── ResumeCanvasT1.tsx
│   │   │   │   ├── SectionDivider.tsx
│   │   │   │   ├── SectionsPanelSidebar.tsx
│   │   │   │   ├── SidebarSections.tsx
│   │   │   │   └── T1HeaderSettingsPanel.tsx
│   │   │   ├── a4.ts
│   │   │   ├── defaults.ts
│   │   │   ├── page.tsx
│   │   │   ├── paginateLayout.ts
│   │   │   ├── paginateRender.ts
│   │   │   ├── pdfExport.ts
│   │   │   └── types.ts
│   │   ├── template-2/
│   │   │   ├── components/
│   │   │   │   ├── AddSectionModalT2.tsx
│   │   │   │   ├── pdfExport.ts
│   │   │   │   ├── PreviewModalT2.tsx
│   │   │   │   ├── RearrangeModalT2.tsx
│   │   │   │   ├── ResumeCanvasT2.tsx
│   │   │   │   ├── T2Primitives.tsx
│   │   │   │   ├── T2SectionDivider.tsx
│   │   │   │   └── T2Sections.tsx
│   │   │   ├── a4.ts
│   │   │   ├── defaults.ts
│   │   │   ├── page.tsx
│   │   │   ├── paginate.ts
│   │   │   └── types.ts
│   │   └── template-3/
│   │       ├── components/
│   │       │   ├── canvas/
│   │       │   │   ├── DatePeriodField.tsx
│   │       │   │   ├── DraggableEntry.tsx
│   │       │   │   ├── SecHead.tsx
│   │       │   │   ├── SectionDivider.tsx
│   │       │   │   └── Toolbar.tsx
│   │       │   ├── icons/
│   │       │   │   └── Icons.tsx
│   │       │   ├── modals/
│   │       │   │   ├── AddSectionModal.tsx
│   │       │   │   ├── AuthModal.tsx
│   │       │   │   ├── CustomSectionConfigModal.tsx
│   │       │   │   ├── DatePickerModal.tsx
│   │       │   │   ├── PaymentModal.tsx
│   │       │   │   ├── PreviewModalT3.tsx
│   │       │   │   ├── RearrangeModal.tsx
│   │       │   │   ├── ResetConfirmModal.tsx
│   │       │   │   └── ShareModal.tsx
│   │       │   ├── previews/
│   │       │   │   ├── AdditionalExperiencePreview.tsx
│   │       │   │   ├── AdditionalPublicationsPreview.tsx
│   │       │   │   ├── AdditionalSkillsPreview.tsx
│   │       │   │   ├── AwardsPreview.tsx
│   │       │   │   ├── BooksPreview.tsx
│   │       │   │   ├── CertificationsPreview.tsx
│   │       │   │   ├── CustomPreview.tsx
│   │       │   │   ├── FindMeOnlinePreview.tsx
│   │       │   │   ├── index.ts
│   │       │   │   ├── IndustryExpertisePreview.tsx
│   │       │   │   ├── InterestsPreview.tsx
│   │       │   │   ├── LanguagesPreview.tsx
│   │       │   │   ├── MyLifePhilosophyPreview.tsx
│   │       │   │   ├── MyTimePreview.tsx
│   │       │   │   ├── ProjectsPreview.tsx
│   │       │   │   ├── PublicationsPreview.tsx
│   │       │   │   ├── ReferencesPreview.tsx
│   │       │   │   ├── SectionPreviewBase.tsx
│   │       │   │   ├── SignaturePreview.tsx
│   │       │   │   ├── StrengthsPreview.tsx
│   │       │   │   └── VolunteeringPreview.tsx
│   │       │   ├── sections/
│   │       │   │   ├── AdditionalExperienceSection.tsx
│   │       │   │   ├── AdditionalSkillsSection.tsx
│   │       │   │   ├── AwardsSection.tsx
│   │       │   │   ├── BooksSection.tsx
│   │       │   │   ├── CertificationSection.tsx
│   │       │   │   ├── CustomSectionRenderer.tsx
│   │       │   │   ├── EducationSection.tsx
│   │       │   │   ├── ExperienceSection.tsx
│   │       │   │   ├── FindMeOnlineSection.tsx
│   │       │   │   ├── HeaderSection.tsx
│   │       │   │   ├── IndustryExpertiseSection.tsx
│   │       │   │   ├── InterestsSection.tsx
│   │       │   │   ├── KeyAchievementsSection.tsx
│   │       │   │   ├── LanguagesSection.tsx
│   │       │   │   ├── MyLifePhilosophySection.tsx
│   │       │   │   ├── MyTimeSection.tsx
│   │       │   │   ├── ProjectsSection.tsx
│   │       │   │   ├── PublicationsSection.tsx
│   │       │   │   ├── ReferencesSection.tsx
│   │       │   │   ├── SignatureSection.tsx
│   │       │   │   ├── SkillsSection.tsx
│   │       │   │   ├── StrengthsSection.tsx
│   │       │   │   ├── SummarySection.tsx
│   │       │   │   ├── types.ts
│   │       │   │   └── VolunteeringSection.tsx
│   │       │   ├── ui/
│   │       │   │   ├── BuilderNavbar.tsx
│   │       │   │   ├── BuilderUI.tsx
│   │       │   │   ├── CanvasToolbar.tsx
│   │       │   │   ├── DesignSidebar.tsx
│   │       │   │   ├── HeaderSettingsPanel.tsx
│   │       │   │   ├── PagedView.tsx
│   │       │   │   └── RightSidebar.tsx
│   │       │   └── ResumeCanvas.tsx
│   │       ├── export/
│   │       │   └── page.tsx
│   │       ├── hooks/
│   │       │   ├── useHistory.ts
│   │       │   └── useZoomPan.ts
│   │       ├── a4.ts
│   │       ├── defaults.ts
│   │       ├── page.tsx
│   │       ├── paginate.ts
│   │       ├── paginateSource.ts
│   │       ├── preparePagedResume.ts
│   │       ├── types.ts
│   │       └── waitForLayout.ts
│   ├── payment/
│   │   ├── cancel/
│   │   │   └── page.tsx
│   │   ├── fail/
│   │   │   └── page.tsx
│   │   └── success/
│   │       └── page.tsx
│   ├── favicon.ico
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── admin/
│   │   ├── AdminConfirmContext.tsx
│   │   ├── AdminHeader.tsx
│   │   ├── AdminSidebar.tsx
│   │   └── AdminToastContext.tsx
│   └── auth/
│       └── GoogleSignInButton.tsx
├── lib/
│   ├── admin-store.ts
│   ├── apiClient.ts
│   ├── paymentClient.ts
│   └── pdfStorage.ts
├── public/
│   ├── landing_page/
│   │   ├── support_sections/
│   │   │   ├── choose-resume.png
│   │   │   ├── how-enhcv-helps.png
│   │   │   ├── left-hand.png
│   │   │   └── right-hand.png
│   │   └── templates/
│   │       ├── template-1.png
│   │       ├── template-2.png
│   │       └── template-3.png
│   ├── patterns/
│   │   ├── arrows.svg
│   │   ├── curves.svg
│   │   ├── diamonds.svg
│   │   ├── dots.svg
│   │   ├── gradient.svg
│   │   ├── hexagons.svg
│   │   ├── squares.svg
│   │   ├── stripes.svg
│   │   ├── tech.svg
│   │   ├── waves.svg
│   │   └── zigzag.svg
│   ├── aynemra-meta.ico
│   ├── file.svg
│   ├── globe.svg
│   ├── llms.txt
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── scripts/
│   ├── admin-login.js
│   ├── login.js
│   ├── package.json
│   └── package-lock.json
├── .env.example
├── .env.local
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── eslint.config.mjs
├── google-test.html
├── middleware.ts
├── next.config.ts
├── next-env.d.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── README.md
├── structure.md
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

---

## 3. Application Routing Structure (`app/`)

```text
app/
├─ accounts/
│  └─ email_change/
│     └─ verify/
│        └─ page.tsx            # Email change verification handler (?token=...)
├─ (auth)/
│  ├─ layout.tsx                # Auth layout shell (split card, branding)
│  ├─ login/
│  │  └─ page.tsx               # Login page (email/password & Google sign-in)
│  ├─ signup/
│  │  └─ page.tsx               # Registration page (form & Google sign-up)
│  ├─ forgot-password/
│  │  └─ page.tsx               # Public password reset request page
│  ├─ password-reset/
│  │  └─ confirm/
│  │     └─ [uidb64]/
│  │        └─ [token]/
│  │           └─ page.tsx      # Password reset confirmation & submission
│  └─ verify-email/
│     └─ page.tsx               # Legacy / signup email verification page
├─ (dashboard)/
│  ├─ layout.tsx                # Dashboard layout (nav: Templates, My Resume, Settings)
│  └─ dashboard/
│     ├─ page.tsx               # "My Resume" page (Template Gallery heading, draft resume)
│     ├─ billing/
│     │  └─ page.tsx            # Subscription, plan details & payment history
│     ├─ settings/
│     │  └─ page.tsx            # Settings (General info, Email change, Security, Forgot Password modal)
│     └─ templates/
│        └─ page.tsx            # "Templates" page (Welcome greeting, full portrait cards)
├─ (landing)/
│  ├─ layout.tsx                # Landing layout with public navbar & footer
│  ├─ page.tsx                  # Marketing home page
│  ├─ components/               # Landing page presentation components
│  │  ├─ CTA.tsx                # Call-to-action banner
│  │  ├─ FAQ.tsx                # Frequently asked questions accordion
│  │  ├─ Features.tsx           # Feature highlights & benefits
│  │  ├─ Footer.tsx             # Public footer with legal and sitemap links
│  │  ├─ Hero.tsx               # Hero banner with primary conversion buttons
│  │  ├─ HowItWorks.tsx         # Step-by-step process explanation
│  │  ├─ LogoIcon.tsx           # Brand SVG logo mark
│  │  ├─ Navbar.tsx             # Public responsive navigation header
│  │  ├─ PricingAdvertisement.tsx # Live pricing cards in USD ($)
│  │  ├─ Stats.tsx              # Trust metrics & achievements
│  │  ├─ SupportSection.tsx     # Help and support promotional section
│  │  ├─ Templates.tsx          # Interactive carousel of templates
│  │  ├─ Testimonials.tsx       # User reviews & social proof
│  │  └─ templates/
│  │     ├─ Icons.tsx           # Template UI icons
│  │     ├─ TemplateCard.tsx    # Landing page template card component
│  │     └─ template-data.ts    # Template static catalog & definitions
│  ├─ cookies/
│  │  └─ page.tsx               # Cookie policy page
│  ├─ privacy/
│  │  └─ page.tsx               # Privacy policy page
│  └─ terms/
│     └─ page.tsx               # Terms of service page
├─ admin/
│  ├─ layout.tsx                # Admin shell layout with AdminHeader and AdminSidebar
│  ├─ page.tsx                  # Unified Single-Page Admin Management Center
│  ├─ api-docs/
│  │  └─ page.tsx               # Admin API reference & interactive viewer
│  ├─ resumes/
│  │  └─ page.tsx               # Resume management subpage
│  ├─ settings/
│  │  └─ page.tsx               # Admin system settings subpage
│  ├─ subscriptions/
│  │  └─ page.tsx               # User subscription records
│  ├─ support/
│  │  └─ page.tsx               # Support ticket management
│  ├─ template-names/
│  │  └─ page.tsx               # Dedicated template name registry view
│  ├─ templates/
│  │  └─ page.tsx               # Legacy template route (redirects to main /admin)
│  └─ users/
│     └─ page.tsx               # User management and role assignment
├─ api/
│  ├─ export/
│  │  └─ route.ts               # Server-side Playwright PDF generation handler
│  └─ payment/
│     └─ sslcommerz/
│        ├─ cancel/
│        │  └─ route.ts         # SSLCommerz cancel webhook & user redirect
│        ├─ fail/
│        │  └─ route.ts         # SSLCommerz fail webhook & user redirect
│        ├─ init/
│        │  └─ route.ts         # Payment session initialization endpoint
│        └─ success/
│           └─ route.ts         # SSLCommerz IPN & payment validation handler
├─ builder/
│  ├─ 1/
│  │  └─ page.tsx               # Redirects to /builder/template-1
│  ├─ 2/
│  │  └─ page.tsx               # Redirects to /builder/template-2
│  ├─ 3/
│  │  └─ page.tsx               # Redirects to /builder/template-3
│  ├─ components/
│  │  └─ SignatureModal.tsx     # Canvas signature capture modal
│  ├─ template-1/
│  │  ├─ components/
│  │  │  ├─ AddSectionModalT1.tsx
│  │  │  ├─ MainSections.tsx
│  │  │  ├─ PagedView.tsx
│  │  │  ├─ PreviewModalT1.tsx
│  │  │  ├─ Primitives.tsx
│  │  │  ├─ RearrangeModalT1.tsx
│  │  │  ├─ ResumeCanvasT1.tsx
│  │  │  ├─ SectionDivider.tsx
│  │  │  ├─ SectionsPanelSidebar.tsx
│  │  │  ├─ SidebarSections.tsx
│  │  │  └─ T1HeaderSettingsPanel.tsx
│  │  ├─ a4.ts                  # Standard A4 sizing constants
│  │  ├─ defaults.ts            # Default resume data and design settings
│  │  ├─ page.tsx               # Template 1 builder editor (Single-Column)
│  │  ├─ paginateLayout.ts      # Multi-page layout break calculator
│  │  ├─ paginateRender.ts      # Canvas page renderer
│  │  ├─ pdfExport.ts           # Client-side PDF export wrapper
│  │  ├─ types.ts               # Template 1 data contracts
│  │  └─ components/            # Template 1 specific subcomponents
│  │     ├─ AddSectionModalT1.tsx
│  │     ├─ MainSections.tsx
│  │     ├─ PagedView.tsx
│  │     ├─ PreviewModalT1.tsx
│  │     ├─ Primitives.tsx
│  │     ├─ RearrangeModalT1.tsx
│  │     ├─ ResumeCanvasT1.tsx
│  │     ├─ SectionDivider.tsx
│  │     ├─ SectionsPanelSidebar.tsx
│  │     ├─ SidebarSections.tsx
│  │     └─ T1HeaderSettingsPanel.tsx
│  ├─ template-2/
│  │  ├─ components/
│  │  │  ├─ AddSectionModalT2.tsx
│  │  │  ├─ pdfExport.ts
│  │  │  ├─ PreviewModalT2.tsx
│  │  │  ├─ RearrangeModalT2.tsx
│  │  │  ├─ ResumeCanvasT2.tsx
│  │  │  ├─ T2Primitives.tsx
│  │  │  ├─ T2SectionDivider.tsx
│  │  │  └─ T2Sections.tsx
│  │  ├─ a4.ts                  # Standard A4 sizing constants
│  │  ├─ defaults.ts            # Template 2 defaults (Modern Tech)
│  │  ├─ page.tsx               # Template 2 builder editor (Two-Column Minimal)
│  │  ├─ paginate.ts            # Layout engine for Template 2
│  │  ├─ pdfExport.ts           # PDF export generator
│  │  ├─ types.ts               # Template 2 data contracts
│  │  └─ components/            # Template 2 specific subcomponents
│  │     ├─ AddSectionModalT2.tsx
│  │     ├─ PreviewModalT2.tsx
│  │     ├─ RearrangeModalT2.tsx
│  │     ├─ ResumeCanvasT2.tsx
│  │     ├─ T2Primitives.tsx
│  │     ├─ T2SectionDivider.tsx
│  │     └─ T2Sections.tsx
│  └─ template-3/
│     ├─ components/
│     │  ├─ canvas/
│     │  │  ├─ DatePeriodField.tsx
│     │  │  ├─ DraggableEntry.tsx
│     │  │  ├─ SecHead.tsx
│     │  │  ├─ SectionDivider.tsx
│     │  │  └─ Toolbar.tsx
│     │  ├─ icons/
│     │  │   └─ Icons.tsx
│     │  ├─ modals/
│     │  │  ├─ AddSectionModal.tsx
│     │  │  ├─ AuthModal.tsx
│     │  │  ├─ CustomSectionConfigModal.tsx
│     │  │  ├─ DatePickerModal.tsx
│     │  │  ├─ PaymentModal.tsx
│     │  │  ├─ PreviewModalT3.tsx
│     │  │  ├─ RearrangeModal.tsx
│     │  │  ├─ ResetConfirmModal.tsx
│     │  │  └─ ShareModal.tsx
│     │  ├─ previews/
│     │  │   ├── AdditionalExperiencePreview.tsx
│     │  │   ├── AdditionalPublicationsPreview.tsx
│     │  │   ├── AdditionalSkillsPreview.tsx
│     │  │   ├── AwardsPreview.tsx
│     │  │   ├── BooksPreview.tsx
│     │  │   ├── CertificationsPreview.tsx
│     │  │   ├── CustomPreview.tsx
│     │  │   ├── FindMeOnlinePreview.tsx
│     │  │   ├── index.ts
│     │  │   ├── IndustryExpertisePreview.tsx
│     │  │   ├── InterestsPreview.tsx
│     │  │   ├── LanguagesPreview.tsx
│     │  │   ├── MyLifePhilosophyPreview.tsx
│     │  │   ├── MyTimePreview.tsx
│     │  │   ├── ProjectsPreview.tsx
│     │  │   ├── PublicationsPreview.tsx
│     │  │   ├── ReferencesPreview.tsx
│     │  │   ├── SectionPreviewBase.tsx
│     │  │   ├── SignaturePreview.tsx
│     │  │   ├── StrengthsPreview.tsx
│     │  │   └── VolunteeringPreview.tsx
│     │  ├─ sections/
│     │  │   ├── AdditionalExperienceSection.tsx
│     │  │   ├── AdditionalSkillsSection.tsx
│     │  │   ├── AwardsSection.tsx
│     │  │   ├── BooksSection.tsx
│     │  │   ├── CertificationSection.tsx
│     │  │   ├── CustomSectionRenderer.tsx
│     │  │   ├── EducationSection.tsx
│     │  │   ├── ExperienceSection.tsx
│     │  │   ├── FindMeOnlineSection.tsx
│     │  │   ├── HeaderSection.tsx
│     │  │   ├── IndustryExpertiseSection.tsx
│     │  │   ├── InterestsSection.tsx
│     │  │   ├── KeyAchievementsSection.tsx
│     │  │   ├── LanguagesSection.tsx
│     │  │   ├── MyLifePhilosophySection.tsx
│     │  │   ├── MyTimeSection.tsx
│     │  │   ├── ProjectsSection.tsx
│     │  │   ├── PublicationsSection.tsx
│     │  │   ├── ReferencesSection.tsx
│     │  │   ├── SignatureSection.tsx
│     │  │   ├── SkillsSection.tsx
│     │  │   ├── StrengthsSection.tsx
│     │  │   ├── SummarySection.tsx
│     │  │   ├── types.ts
│     │  │   └── VolunteeringSection.tsx
│     │  ├─ ui/
│     │  │   ├── BuilderNavbar.tsx
│     │  │   ├── BuilderUI.tsx
│     │  │   ├── CanvasToolbar.tsx
│     │  │   ├── DesignSidebar.tsx
│     │  │   ├── HeaderSettingsPanel.tsx
│     │  │   ├── PagedView.tsx
│     │  │   └── RightSidebar.tsx
│     │  └── ResumeCanvas.tsx
│     ├─ export/
│     │  └─ page.tsx            # Clean serverless rendering target for PDF export
│     └─ hooks/
│        ├─ useHistory.ts       # Undo / redo state history hook
│        └─ useZoomPan.ts       # Canvas zoom and panning hook
├─ favicon.ico                  # Application browser favicon
├─ globals.css                  # Global Tailwind stylesheet and custom styles
├─ layout.tsx                   # Root HTML shell & font providers
└─ page.tsx                     # Root page loader (routes to landing page)
```
