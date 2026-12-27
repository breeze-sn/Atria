# ADR 0009: Next.js App Router as the application host

- **Status:** Accepted for migration
- **Date:** 2026-12-27

## Context

Atria currently uses Vite to serve and bundle a React single-page application. The product already has working client-side navigation, interactive builder state, browser storage, and a regression test suite. Replacing the runtime and rewriting every route at the same time would combine infrastructure risk with unnecessary product changes.

## Decision

Adopt Next.js App Router as the application runtime and deployment framework while retaining React 19 and the existing React Router navigation layer during this migration. A catch-all App Router page mounts the existing client application without server-rendering browser-dependent router code. This preserves all current URLs, nested foundation routes, and client interactions while Next.js takes over development, production builds, and hosting.

The application can move individual routes to native App Router pages in later, separately tested work. That route-by-route transition is not part of this migration.

## Consequences

- React remains the UI library; Next.js is the framework and runtime.
- Existing product pages and client-side behavior remain intact.
- Next.js owns the root document, metadata, CSS entry point, and deployment build.
- Browser-dependent application code remains client-rendered until it is deliberately adapted for server rendering.
- The legacy Vite entry point and Vite-specific contribution glob are removed from the production path.
- Vitest may continue using Vite as its test runner/configuration dependency; it is not used to run or build the application.
