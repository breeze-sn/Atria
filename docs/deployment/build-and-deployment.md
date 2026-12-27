# Build and Deployment

## 1. Overview

Atria is built with Next.js 16 App Router and React 19, and deployed to Vercel using its native Next.js integration. The current interface is mounted as a client-rendered React application so existing React Router paths and browser interactions remain stable during the framework migration.

## 2. Local production build

```bash
npm install
npm run build
npm run start
```

Next.js writes build output to `.next/`. The production server runs locally at `http://localhost:3000`.

## 3. Vercel configuration

`vercel.json` selects the `nextjs` framework preset and runs the standard install and build commands:

```json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "installCommand": "npm install"
}
```

Vercel detects and deploys the Next.js application. The previous static output directory and SPA rewrite are no longer required.

## 4. Routes and direct requests

The App Router catch-all page mounts the existing React application for all public routes. This keeps direct requests and refreshes working for `/docs`, `/explore/*`, and `/studio` while preserving the established client-side route definitions in `src/App.jsx`.

## 5. Quality workflow

GitHub Actions runs on pushes and pull requests. It installs dependencies, runs Vitest, validates community contribution data, builds the Next.js app, and runs Playwright checks across desktop, tablet, and mobile Chromium projects.

Run the checks locally:

```bash
npm install
npm test
npm run validate:contributions
npm run build
npm run test:e2e
```

## 6. Rollback

The migration is isolated on `migration/nextjs-app-router`. It does not replace `main` or the current production deployment. Review the branch and its CI results before merging or promoting it.

## 7. Related documents

- [CI/CD](ci-cd.md)
- [Testing strategy](../quality/testing-strategy.md)
- [ADR-0009: Next.js App Router](../architecture/adr/0009-nextjs-app-router.md)
