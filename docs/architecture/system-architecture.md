# System Architecture

## Purpose

This document describes Atria as implemented after the Next.js migration: its runtime, routing boundary, styling, external integrations, deployment, and current constraints.

## 1. System scope

Atria is an open-source design system studio. The repository delivers:
- a public landing page and interactive playground;
- a documentation hub;
- an Explore workspace with Foundations, Tokens, Components, and Community;
- an interactive Studio builder;
- local browser persistence for editable workspaces;
- automated unit, integration, and browser regression checks.

The repository also contains an Express health-check scaffold and Prisma configuration. Hosted accounts, cloud sync, and collaborative editing are not implemented.

## 2. Runtime architecture

Next.js 16 App Router is the application runtime and Vercel deployment framework. React 19 remains the UI library.

The root document and global stylesheet are defined in `src/app/layout.jsx`. The optional catch-all route in `src/app/[[...path]]/page.jsx` dynamically loads `src/App.jsx` with server rendering disabled. This is intentional: the existing application uses browser history, local storage, clipboard access, and other browser APIs.

The existing React Router 7 route tree remains the client-side navigation layer during this migration. It preserves:
- `/`
- `/docs`
- `/explore`
- `/explore/foundations`
- `/explore/foundations/:categoryId/:resourceId`
- `/explore/tokens`
- `/explore/components`
- `/explore/community`
- `/studio`

This is a compatibility-first transition. Individual routes can move to native App Router pages later, with separate regression coverage.

## 3. Rendering and state

| Concern | Current implementation |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19 with JSX |
| Rendering | Existing product UI is client-rendered |
| Routing | React Router 7 inside the App Router catch-all |
| Styling | Handwritten global CSS and CSS custom properties |
| Icons | Phosphor Icons |
| Motion | CSS; GSAP remains available for future interaction work |
| State | React component state and context |
| Persistence | Browser local storage for local workspaces |
| Data | Static resource data and checked-in community JSON |
| Unit/integration tests | Vitest, React Testing Library, JSDOM |
| Browser regression | Playwright across desktop, tablet, and mobile Chromium |

Vitest continues to use Vite's configuration integration. Vite is not the application dev server or production bundler.

## 4. Request flow

```mermaid
flowchart TD
  Visitor([Visitor]) --> Vercel[Vercel / Next.js]
  Vercel --> Root[App Router root layout]
  Root --> CatchAll[Optional catch-all page]
  CatchAll --> Client[React client application]
  Client --> RR[React Router route tree]
  RR --> Pages[Landing / Explore / Studio / Docs]
  Client --> Local[Browser storage and clipboard]
  Maintainer([Maintainer]) --> GitHub[GitHub repository]
  GitHub --> Actions[GitHub Actions]
  Actions --> Tests[Vitest + Playwright + Next build]
```

## 5. Deployment

Vercel uses its native Next.js framework integration. `vercel.json` specifies the Next.js framework and standard install/build commands; no static output directory or SPA rewrite is required.

Local commands:

```bash
npm install
npm run dev
npm test
npm run validate:contributions
npm run build
npm run start
npm run test:e2e
```

The optional Express server remains a separate process started with `npm run dev:server`.

## 6. Boundaries and known tradeoffs

- The current client application is not yet decomposed into server-rendered route segments.
- React Router remains in place to protect existing route behaviour during the migration.
- Browser-only functionality stays behind the client boundary.
- The framework migration does not add a backend, hosted database, authentication, or cloud persistence.
- The lockfile must be refreshed with `npm install` after the Next.js dependency change.

## 7. Architecture decisions

See [ADR-0009](adr/0009-nextjs-app-router.md) for the migration rationale and [the ADR index](adr/README.md) for earlier decisions.
