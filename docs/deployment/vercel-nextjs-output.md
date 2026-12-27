# Vercel output directory

Atria uses the Next.js App Router. Keep Vercel's project Output Directory setting on automatic detection (unset); do not point it at the legacy Vite `build` directory. Next.js generates its own `.next` build output and Vercel handles the framework output automatically.

The project should use the Next.js framework preset, `npm run build` as its build command, and `npm install` as its install command.
