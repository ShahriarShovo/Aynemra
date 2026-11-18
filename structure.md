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

## 2. Root-Level Structure

```text
cvbuilder/
├─ .next/                       # Next.js build output & cache
├─ app/                         # App Router routes and page definitions
├─ components/                  # Shared / reusable UI components
├─ lib/                         # Shared utilities, API client & stores
├─ public/                      # Static assets, template graphics, icons
├─ .env.example                 # Example environment variables
├─ .env.local                   # Local environment configuration
├─ .gitignore                   # Git ignore specifications
├─ AGENTS.md                    # Agent instructions & guidelines
├─ CLAUDE.md                    # Claude CLI reference
├─ eslint.config.mjs            # ESLint configuration
├─ middleware.ts                # Next.js route protection & role redirector
├─ next-env.d.ts                # Next.js TypeScript declarations
├─ next.config.ts               # Next.js rewrites, output tracing, external packages
├─ package.json                 # Project dependencies & scripts
├─ package-lock.json            # Locked dependency tree
├─ postcss.config.mjs           # PostCSS configuration
├─ README.md                    # Project overview & quickstart
├─ structure.md                 # System architecture & file tree documentation
├─ tsconfig.json                # TypeScript compiler configuration
└─ node_modules/                # Installed Node.js dependencies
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
│     ├─ a4.ts                  # Standard A4 sizing constants
│     ├─ defaults.ts            # Template 3 defaults (Executive Suite)
│     ├─ page.tsx               # Template 3 builder editor (Multi-Section Leadership)
│     ├─ paginate.ts            # Dynamic height & page break engine
│     ├─ paginateSource.ts      # Source node layout resolver
│     ├─ preparePagedResume.ts  # Pre-render pagination utility
│     ├─ types.ts               # Template 3 data contracts
│     ├─ waitForLayout.ts       # DOM layout stabilization utility
│     ├─ components/
│     │  ├─ ResumeCanvas.tsx    # Core visual editing canvas
│     │  ├─ canvas/             # Canvas toolbar and drop targets
│     │  ├─ icons/              # Builder SVG icon set
│     │  ├─ modals/
│     │  │  ├─ AuthModal.tsx    # Modal prompting guests to sign in/up to save
│     │  │  ├─ PaymentModal.tsx # SSLCommerz checkout trigger modal
│     │  │  ├─ PreviewModalT3.tsx # Fullscreen live ATS resume preview
│     │  │  ├─ RearrangeModal.tsx # Drag-and-drop section order modal
│     │  │  ├─ ResetConfirmModal.tsx # Confirmation for reset action
│     │  │  └─ ShareModal.tsx   # Public link sharing modal
│     │  ├─ previews/           # Read-only section preview components
│     │  ├─ sections/           # Interactive in-place editable section components
│     │  └─ ui/
│     │     ├─ BuilderNavbar.tsx# Builder header (back button, logo, tools, profile)
│     │     ├─ BuilderUI.tsx    # Main builder wrapper container
│     │     ├─ CanvasToolbar.tsx# Zoom, pan, and page view controls
│     │     ├─ DesignSidebar.tsx# Color, font, margin, and spacing controls
│     │     ├─ HeaderSettingsPanel.tsx # Header alignment & style controls
│     │     ├─ PagedView.tsx    # Paged editor layout shell
│     │     └─ RightSidebar.tsx # Quick actions (Preview, Download, Share)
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

---

## 4. Shared Components & Client Libraries

### Components (`components/`)
```text
components/
├─ admin/
│  ├─ AdminConfirmContext.tsx   # Custom animated confirmation modal context
│  ├─ AdminHeader.tsx           # Admin top navigation bar with user profile
│  ├─ AdminSidebar.tsx          # Admin collapsible sidebar navigation
│  └─ AdminToastContext.tsx     # Toast notification system for admin actions
└─ auth/
   └─ GoogleSignInButton.tsx    # Reusable Google One-Tap & standard OAuth button
```

### Libraries (`lib/`)
```text
lib/
├─ admin-store.ts               # Admin caching, metrics, and template store
└─ apiClient.ts                 # Centralized fetchClient with:
                                # - Automatic token refresh on 401
                                # - Recursive DRF error formatter (formatApiError)
                                # - Dual session token storage (access_token, isLoggedIn)
                                # - Clean centralized logout() function
```

---

## 5. Middleware & URL Rewrites

### Middleware (`middleware.ts`)
- **Protected Paths**: `/dashboard/*`, `/admin/*`, `/builder/*`.
- **Role Enforcement**: Non-admin users visiting `/admin` are automatically redirected to `/dashboard/templates`.
- **Session Preservation**: Unauthenticated users are redirected to `/login?next=<path>`.
- **Auth Route Bypass**: Authenticated users visiting `/login` or `/signup` are redirected to `/dashboard/templates` (or `/admin` if admin).

### Rewrites (`next.config.ts`)
- `/accounts/password_reset/confirm/:uidb64/:token/` ➔ `/password-reset/confirm/:uidb64/:token`
- `/accounts/password_reset/confirm/:uidb64/:token` ➔ `/password-reset/confirm/:uidb64/:token`
- `/accounts/email/change/verify` ➔ `/accounts/email_change/verify`
- `/accounts/email/change/verify/` ➔ `/accounts/email_change/verify`

---

## 6. Functional Architecture by Feature

### Landing Site (`app/(landing)/`)
- Clean marketing experience presenting the CV Builder value proposition.
- Template cards display live USD pricing synchronized with admin configs.
- Interactive template previews accessible without signing in.

### Authentication & Account Security (`app/(auth)/`, `app/accounts/`, `lib/apiClient.ts`)
- **Login / Signup**: Synchronously writes `access_token`, `refresh_token`, `user_role`, `user_full_name`, `user_email`, `isLoggedIn = 'true'`, and sets the `auth_session` cookie.
- **Email Change Verification**: Dedicated handler at `/accounts/email_change/verify` accepts JWT token, posts to `accounts/email/change/verify/`, updates local state, and auto-redirects.
- **Password Reset Flow**: Request reset from `/forgot-password` or `/dashboard/settings`; confirm new password at `/password-reset/confirm/[uidb64]/[token]/` with clean validation feedback.

### User Dashboard (`app/(dashboard)/dashboard/`)
- **Templates** (`/dashboard/templates`): Primary post-login destination. Greets the user with `Welcome, {userName}!`, displays full-aspect portrait template cards (`aspect-[1/1.2]`), live pricing, and direct "Use this template" triggers.
- **My Resume** (`/dashboard`): Displays draft resumes in progress and saved resumes.
- **Settings** (`/dashboard/settings`): Profile management, name updating, email change request, password change form, and "Forgot Password" modal.

### Unified Admin Center (`app/admin/page.tsx`)
- Single-page command center replacing multi-tab fragmentation.
- Real-time synchronization with Django backend endpoints (`product/home/cv-templates/`, `product/cv-template-details/`).
- **Template Display Names**: Accessible via dedicated modal with instant dropdown, inline rename, create, and delete with CASCADE shield protection (deleting a display name resets the template to unassigned without deleting the template card).

### CV / Resume Builder (`app/builder/`)
- Unified top navbar with:
  - **Top Left**: Back navigation button (`← Back to Templates` for authenticated users; `← Back to Home` for guests) and Aynemra logo.
  - **Top Right**: Real user profile avatar with dropdown (Templates, My Resumes, Settings, Sign out).
  - **Toolbar**: Undo, Redo, Reset, History, Rearrange, Design & Font.
- Responsive canvas with real-time editing, ATS optimization score, and PDF export.

---

*This document reflects the verified structure and state of the repository as of November 2026.*
