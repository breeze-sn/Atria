# Testing Strategy

## 1. Current state

Atria has a Vitest and Testing Library suite, Playwright browser regression checks, a contribution-data validator, and no configured lint script. GitHub Actions runs the unit/component suite, browser checks, contribution validation, and a production build.

- `npm install` resolves and installs the dependencies declared in `package.json`.
- `npm test` runs the Vitest suite.
- `npm run validate:contributions` validates community JSON files.
- `npm run build` verifies the Next.js production build.
- GitHub Actions runs contribution validation, tests, and the production build for pushes and pull
  requests targeting `main`.
- UI behaviour still needs focused manual verification.

## 2. Current quality gates

| Gate | Mechanism | Status |
|---|---|---|
| Dependency install | `npm install` | Enforced in CI |
| Contribution schema | `npm run validate:contributions` | Enforced in CI |
| Automated unit/component tests | `npm test` | Enforced in CI |
| Production build | `npm run build` | Enforced in CI |
| Routes and navigation | Playwright smoke tests | Enforced in CI |
| Editor and export behaviour | Manual checks | Required for relevant changes |
| Responsive layout | Playwright viewport checks | Enforced in CI on desktop, iPad-sized and mobile contexts |
| Keyboard and accessibility | Manual checks | Required for interactive changes |
| Automated unit/component tests | Vitest and Testing Library | Enforced in CI |
| Browser end-to-end checks | Playwright + Chromium | Enforced in CI |
| Community data validation | Node.js validation script | Configured |
| Linting and formatting | Not configured | Future work |

## 3. Manual test matrix

Run checks with `npm test`, `npm run validate:contributions`, and `npm run build`. For production routing, run `npm run build && npm run start`.

### Routes

| Test | Expected |
|---|---|
| Open `/` | Landing page renders |
| Open `/docs` | Documentation hub renders |
| Open `/explore` | Redirects to Overview |
| Open `/explore/foundations` | Foundations catalogue renders |
| Open `/explore/foundations/colour/warm-earth` | Warm Earth resource editor renders |
| Open `/explore/tokens` | Token workspace renders |
| Open `/explore/components` | Component library renders |
| Open `/explore/community` | Filterable community library renders |
| Refresh a nested foundation route | Same resource renders after refresh |
| Open `/studio/anything` | Redirects to `/explore` |
| Open an unknown route | Redirects to `/` |

### Foundations

- [ ] Open each category and select a preset.
- [ ] Confirm the detail route reflects the selected resource.
- [ ] Edit a colour name and value; confirm the preview and HEX value update.
- [ ] Edit typography size and weight.
- [ ] Edit spacing and radius values.
- [ ] Add a colour and confirm it appears in the palette.
- [ ] Copy an individual value and the generated CSS.
- [ ] Export CSS and JSON; verify the downloaded contents.
- [ ] Refresh the page and confirm local edits persist.
- [ ] Reset and confirm the original preset values return.
- [ ] Confirm editing one preset does not change another preset.

### Tokens

- [ ] Search by token name, value, and description.
- [ ] Switch between All, Primitive, and Semantic filters.
- [ ] Edit a token name and value.
- [ ] Add and delete a token.
- [ ] Copy an individual value.
- [ ] Export CSS and JSON and inspect the contents.
- [ ] Refresh and confirm local collection changes persist.
- [ ] Reset and confirm the starter collection returns.

### Components

- [ ] Select all ten component entries.
- [ ] Confirm each entry displays its own preview and description.
- [ ] Test button variants and editable text.
- [ ] Test text-field input and error/disabled states.
- [ ] Open and close the modal using its controls and backdrop.
- [ ] Switch tabs, change the dropdown, and toggle the checkbox.
- [ ] Switch between React and CSS snippets.
- [ ] Copy snippets and confirm clipboard feedback.
- [ ] Check keyboard focus and narrow-screen layout.

### Responsive and accessibility checks

- [ ] Check at 1440px, 1024px, 768px, 600px, and 375px widths.
- [ ] Navigate using only the keyboard.
- [ ] Confirm visible focus for interactive controls.
- [ ] Confirm controls have accessible names and labels.
- [ ] Check text contrast and avoid relying on colour alone.
- [ ] Enable reduced motion and confirm animations are minimised.
- [ ] Zoom to 200% and confirm content remains reachable.

### General

- [ ] No unexpected console errors on changed routes.
- [ ] Clipboard failures do not show false success feedback.
- [ ] Internal and external links go to the expected destinations.
- [ ] Browser local-storage limitations are documented accurately.

## 4. Browser regression tests

Playwright runs the application in real Chromium browser contexts for desktop, iPad-sized tablet, and mobile viewports. The current smoke suite covers the landing page, Explore overview and modules, Studio, and Docs. It checks that each route renders a main landmark and page heading without uncaught browser errors, and verifies the primary navigation links.

Responsive checks visit the landing page, Explore, Studio, and Docs at every configured viewport and fail if the document or body creates horizontal page overflow. The viewport metadata is also checked on mobile.

Install the browser-test runner locally once, then install its Chromium browser:

```bash
npm install --no-save --package-lock=false @playwright/test@1.56.1
npx playwright install chromium
```

Run browser checks with `npm run test:e2e`. Run the full local quality sequence with `npm run test:all`.

## 5. Next automation targets

1. Add interaction coverage for foundation editing, token import/export, and Studio save/restore flows.
2. Add automated accessibility scans for labels, landmarks, contrast, and keyboard focus.
3. Add visual snapshot baselines only after the responsive layouts stabilise.

## 6. CI commands

The GitHub Actions quality gate runs on pushes to `main`/`master`, pull requests, and manual dispatch. It runs the unit/component tests, contribution validation, production build, and a separate Playwright browser job.

```bash
npm install
npm test
npm run validate:contributions
npm run build
npm run test:e2e
```

The browser job installs the pinned Playwright runner and Chromium before running `npm run test:e2e`. Linting is not configured.

## Related documents

- [Quality overview](README.md)
- [Accessibility](accessibility.md)
- [Coding standards](coding-standards.md)
- [Review checklist](review-checklist.md)
- [CI/CD](../deployment/ci-cd.md)
