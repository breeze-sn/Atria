# Installation

## Requirements

- Git
- Node.js 20.9 or newer (CI uses Node.js 22)
- npm

Check versions:

```bash
node --version
npm --version
git --version
```

## Clone and install

```bash
git clone https://github.com/breeze-sn/Atria.git
cd Atria
npm install
```

Use `npm install` after dependency changes so `package-lock.json` is refreshed. Once the lockfile is current, `npm ci` can be used for a clean reproducible install.

## Start the app

```bash
npm run dev
```

Open http://localhost:3000. The frontend is served by Next.js App Router.

## Optional Express health-check server

In a second terminal:

```bash
npm run dev:server
```

The Express scaffold uses port 4000 by default. Check:

```bash
curl http://localhost:4000/api/health
```

Set `PORT` in `.env` to change the API port.

## Routes to verify

| URL | Expected |
|---|---|
| `http://localhost:3000/` | Landing page |
| `http://localhost:3000/docs` | Documentation hub |
| `http://localhost:3000/explore` | Explore overview |
| `http://localhost:3000/explore/foundations` | Foundations catalogue |
| `http://localhost:3000/explore/foundations/colour/warm-earth` | Foundation detail editor |
| `http://localhost:3000/explore/tokens` | Token workspace |
| `http://localhost:3000/explore/components` | Component library |
| `http://localhost:3000/explore/community` | Community library |
| `http://localhost:3000/studio` | Studio builder |

## Tests and production build

```bash
npm test
npm run validate:contributions
npm run build
npm run start
```

For browser regression tests, install Playwright and Chromium if they are not already present:

```bash
npm install --no-save --package-lock=false @playwright/test@1.56.1
npx playwright install chromium
npm run test:e2e
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Unsupported Node version | Upgrade to Node.js 20.9 or newer |
| Port 3000 is busy | Start Next.js with `npm run dev -- --port 3001` |
| Port 4000 is busy | Set a different `PORT` for the Express server |
| Dependency install fails | Run `npm install` and commit the refreshed lockfile |
| Clipboard is unavailable | Use localhost or HTTPS and allow clipboard access |
| Fonts do not load offline | The browser uses the configured fallback fonts |
