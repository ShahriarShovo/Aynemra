# CV Builder Project Structure

This project is a Next.js resume/CV builder application for creating, customizing, previewing, and exporting professional resumes. It combines landing pages, authentication flows, dashboard screens, admin views, and a multi-template resume editor.

## 1. Project overview

- Framework: Next.js 16 (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- UI: React 19
- Core use cases:
  - marketing / landing page
  - auth pages (login, signup, forgot password, reset password, email verification)
  - dashboard and admin panels
  - custom CV/resume builder with multiple templates
  - PDF/export generation utilities
  - payment API integration (SSLCommerz)

## 2. Root-level structure

```text
cvbuilder/
├─ .next/                       # Next.js build output/cache
├─ app/                         # App Router pages and route groups
├─ components/                  # Shared/reusable UI components
├─ lib/                         # Shared client-side utilities/services
├─ public/                      # Static assets and generated content
├─ .env.example                 # example environment file
├─ .env.local                   # local environment config
├─ .git/                       # Git metadata
├─ .gitignore                   # git ignore rules
├─ AGENTS.md                    # repo instructions for agents
├─ CLAUDE.md                    # Claude instructions
├─ eslint.config.mjs            # ESLint config
├─ next-env.d.ts                # Next.js TS declarations
├─ next.config.ts               # Next.js config
├─ package-lock.json            # lockfile for dependencies
├─ package.json                 # project dependencies and scripts
├─ postcss.config.mjs           # PostCSS config
├─ README.md                    # project bootstrap info
├─ structure.md                 # project structure overview
├─ structure.txt                # plain-text project structure overview
├─ tsconfig.json                # TypeScript config
├─ node_modules/                # installed dependencies
└─ .gitignore                   # git ignore rules
```

## 3. Application routing structure

```text
app/
├─ (auth)/
│  ├─ layout.tsx
│  ├─ forgot-password/
│  │  └─ page.tsx
│  ├─ login/
│  │  └─ page.tsx
│  ├─ password-reset/
│  │  └─ confirm/
│  │     └─ [uidb64]/
│  ├─ signup/
│  │  └─ page.tsx
│  └─ verify-email/
│     └─ page.tsx
├─ (dashboard)/
│  ├─ layout.tsx
│  └─ dashboard/
│     ├─ page.tsx
│     ├─ billing/
│     │  └─ page.tsx
│     ├─ settings/
│     │  └─ page.tsx
│     └─ templates/
│        └─ page.tsx
├─ (landing)/
│  ├─ layout.tsx
│  ├─ page.tsx
│  ├─ components/
│  │  ├─ CTA.tsx
│  │  ├─ FAQ.tsx
│  │  ├─ Features.tsx
│  │  ├─ Footer.tsx
│  │  ├─ Hero.tsx
│  │  ├─ HowItWorks.tsx
│  │  ├─ LogoIcon.tsx
│  │  ├─ Navbar.tsx
│  │  ├─ PricingAdvertisement.tsx
│  │  ├─ Stats.tsx
│  │  ├─ SupportSection.tsx
│  │  ├─ Templates.tsx
│  │  ├─ Testimonials.tsx
│  │  └─ templates/
│  │     ├─ Icons.tsx
│  │     ├─ TemplateCard.tsx
│  │     └─ template-data.ts
│  ├─ cookies/
│  │  └─ page.tsx
│  ├─ privacy/
│  │  └─ page.tsx
│  └─ terms/
│     └─ page.tsx
├─ admin/
│  ├─ layout.tsx
│  ├─ page.tsx
│  ├─ api-docs/
│  │  └─ page.tsx
│  ├─ resumes/
│  │  └─ page.tsx
│  ├─ settings/
│  │  └─ page.tsx
│  ├─ subscriptions/
│  │  └─ page.tsx
│  ├─ support/
│  │  └─ page.tsx
│  ├─ templates/
│  │  └─ page.tsx
│  └─ users/
│     └─ page.tsx
├─ api/
│  ├─ export/
│  │  └─ route.ts
│  └─ payment/
│     └─ sslcommerz/
│        ├─ cancel/
│        ├─ fail/
│        ├─ init/
│        └─ success/
├─ builder/
│  ├─ 1/
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ types.ts
│  │  └─ components/
│  │     ├─ MainSections.tsx
│  │     ├─ PreviewModalT1.tsx
│  │     ├─ Primitives.tsx
│  │     ├─ RearrangeModalT1.tsx
│  │     ├─ ResumeCanvasT1.tsx
│  │     ├─ SidebarSections.tsx
│  │     └─ T1HeaderSettingsPanel.tsx
│  ├─ 2/
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ types.ts
│  │  └─ components/
│  │     ├─ PreviewModalT2.tsx
│  │     ├─ RearrangeModalT2.tsx
│  │     ├─ ResumeCanvasT2.tsx
│  │     ├─ T2Primitives.tsx
│  │     ├─ T2SectionDivider.tsx
│  │     └─ T2Sections.tsx
│  ├─ 3/
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ types.ts
│  │  └─ components/
│  │     ├─ AddSectionModal.tsx
│  │     ├─ AuthModal.tsx
│  │     ├─ BuilderNavbar.tsx
│  │     ├─ BuilderUI.tsx
│  │     ├─ DatePickerModal.tsx
│  │     ├─ DesignSidebar.tsx
│  │     ├─ HeaderSettingsPanel.tsx
│  │     ├─ PagedView.tsx
│  │     ├─ pdfExport.ts
│  │     ├─ PreviewModal.tsx
│  │     ├─ RearrangeModal.tsx
│  │     ├─ ResumeCanvas.tsx
│  │     └─ RightSidebar.tsx
│  ├─ components/
│  │  └─ SignatureModal.tsx
│  ├─ template-1/
│  │  ├─ a4.ts
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ paginateLayout.ts
│  │  ├─ paginateRender.ts
│  │  ├─ pdfExport.ts
│  │  ├─ types.ts
│  │  └─ components/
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
│  │  ├─ a4.ts
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ paginate.ts
│  │  ├─ pdfExport.ts
│  │  ├─ types.ts
│  │  └─ components/
│  │     ├─ AddSectionModalT2.tsx
│  │     ├─ PreviewModalT2.tsx
│  │     ├─ RearrangeModalT2.tsx
│  │     ├─ ResumeCanvasT2.tsx
│  │     ├─ T2Primitives.tsx
│  │     ├─ T2SectionDivider.tsx
│  │     └─ T2Sections.tsx
│  ├─ template-3/
│  │  ├─ a4.ts
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ paginate.ts
│  │  ├─ paginateSource.ts
│  │  ├─ preparePagedResume.ts
│  │  ├─ types.ts
│  │  ├─ waitForLayout.ts
│  │  ├─ components/
│  │  │  ├─ ResumeCanvas.tsx
│  │  │  ├─ canvas/
│  │  │  ├─ icons/
│  │  │  ├─ modals/
│  │  │  ├─ previews/
│  │  │  ├─ sections/
│  │  │  └─ ui/
│  │  ├─ export/
│  │  └─ hooks/
│  └─ globals.css
├─ globals.css
├─ layout.tsx
└─ page.tsx
```

## 4. Shared components and utilities

```text
components/
└─ admin/
   ├─ AdminHeader.tsx
   ├─ AdminSidebar.tsx
   └─ AdminToastContext.tsx
└─ auth/
   ├─ GoogleSigninButton.tsx
```

```text
lib/
├─ admin-store.ts
└─ apiClient.ts
```

## 5. Public assets

```text
public/
├─ llms.txt
├─ aynemra-meta.ico
├─ file.svg
├─ globe.svg
├─ next.svg
├─ vercel.svg
├─ landing_page/
│  ├─ support_sections/
│  └─ templates/
├─ patterns/
└─ ...
```

## 6. Functional architecture by feature

### Landing site
- `app/(landing)/page.tsx` loads the main marketing page.
- `app/(landing)/components/` contains reusable landing-page sections like hero, pricing, FAQ, and templates.

### Authentication flow
- `app/(auth)/login/page.tsx`, `signup/page.tsx`, `forgot-password/page.tsx`
- `app/(auth)/password-reset/confirm/[uidb64]/` handles the reset confirmation flow.
- `app/(auth)/verify-email/page.tsx` handles email verification.
- Auth pages are grouped under a route-segment layout to keep a consistent auth UI shell.

### Dashboard
- `app/(dashboard)/dashboard/page.tsx` acts as the main dashboard entry.
- Subpages include billing, templates, and settings.

### Admin area
- `app/admin/` includes staff/admin pages for API docs, resumes, settings, subscriptions, support, templates, and users.
- `components/admin/` provides the admin shell components.

### Resume builder
- `app/builder/` is the core builder experience.
- Templates are split into numbered versions and template-specific implementations:
  - `1/` and `template-1/`
  - `2/` and `template-2/`
  - `3/` and `template-3/`
- The builder includes data defaults, rendering logic, page pagination, export utilities, reusable sections, and template-specific toolbars.

### APIs and payments
- `app/api/export/route.ts` handles export actions.
- `app/api/payment/sslcommerz/` includes payment callbacks and initialization routes for SSLCommerz success/fail/cancel flows.

### Data and state
- `lib/admin-store.ts` likely stores admin-related state.
- `lib/apiClient.ts` provides API interaction utilities.

## 7. Design intent of the repo

The repository is structured as a modular Next.js app with separate route groups for:

1. public-facing marketing pages
2. authenticated user workspace
3. admin operations
4. builder/editor experience
5. API handlers for export and payment integration

This structure helps keep the project scalable while separating user-facing marketing, application features, and resume-generation logic.

## 8. Suggested future structure improvements

As the application grows, the following refactors could improve maintainability:

- move all API logic into a dedicated `features/` or `modules/` domain structure
- isolate template-specific code under `app/builder/templates/`
- centralize shared resume types and schema validation
- split builder state and export logic into clearer domain folders
- add a `services/` folder for payment and export integrations

This document reflects the current filesystem structure of the project as it exists in the repository.
