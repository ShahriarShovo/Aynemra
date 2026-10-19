# CV Builder Project Structure

This project is a Next.js resume/CV builder application for creating, customizing, previewing, and exporting professional resumes. It combines landing pages, authentication flows, dashboard screens, admin views, and a multi-template resume editor.

## 1. Project overview

- Framework: Next.js 16 (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- UI: React 19
- Core use cases:
  - marketing / landing page
  - auth pages (login, signup, forgot password)
  - dashboard and admin panels
  - custom CV/resume builder with multiple templates
  - PDF/export generation utilities
  - payment API integration (SSLCommerz)

## 2. Root-level structure

```text
cvbuilder/
├─ app/                         # App Router pages and route groups
├─ components/                  # Shared/reusable UI components
├─ lib/                         # Shared client-side utilities/services
├─ public/                      # Static assets and generated content
├─ .env.example                 # example environment file
├─ .env.local                   # local environment config
├─ .gitignore                   # git ignore rules
├─ AGENTS.md                    # repo instructions for agents
├─ CLAUDE.md                   # Claude instructions
├─ eslint.config.mjs            # ESLint config
├─ next-env.d.ts                # Next.js TS declarations
├─ next.config.ts               # Next.js config
├─ package.json                 # project dependencies and scripts
├─ postcss.config.mjs           # PostCSS config
├─ README.md                    # project bootstrap info
├─ structure.md                 # project structure overview
├─ structure.txt                # plain-text project structure overview
├─ tsconfig.json                # TypeScript config
└─ node_modules/                # installed dependencies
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
│  └─ signup/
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
│  ├─ users/
│  │  └─ page.tsx
│  └─ ...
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
│  ├─ 3/
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ types.ts
│  │  └─ components/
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
│  ├─ template-2/
│  │  ├─ a4.ts
│  │  ├─ defaults.ts
│  │  ├─ page.tsx
│  │  ├─ paginate.ts
│  │  ├─ types.ts
│  │  └─ components/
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
├─ landing_page/
│  ├─ support_sections/
│  └─ templates/
└─ patterns/
```

## 6. Functional architecture by feature

### Landing site
- `app/(landing)/page.tsx` loads the main marketing page.
- `app/(landing)/components/` contains reusable landing-page sections like hero, pricing, FAQ, and templates.

### Authentication flow
- `app/(auth)/login/page.tsx`, `signup/page.tsx`, `forgot-password/page.tsx`
- Auth pages are grouped under a route segment layout to keep a consistent auth UI shell.

### Dashboard
- `app/(dashboard)/dashboard/page.tsx` acts as the main dashboard entry.
- Subpages include billing, templates, and settings.

### Admin area
- `app/admin/` includes staff/admin pages for API docs, resumes, settings, subscriptions, support, templates, and users.
- `components/admin/` provides the admin shell components.

### Resume builder
- `app/builder/` is the core builder experience.
- Templates are split into numbered versions and specific template variants:
  - `1/` and `template-1/`
  - `2/` and `template-2/`
  - `3/` and `template-3/`
- The builder includes data defaults, rendering logic, page pagination, export utilities, and reusable sections.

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
