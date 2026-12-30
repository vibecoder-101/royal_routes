# Royal Routes Kashmir

Public travel storefront built with React, Express, and PostgreSQL. Customers can browse destinations, curated holiday packages, boutique stays, road trips, offers, and traveler reels, save favorite trips on their device, submit private quote or callback requests, and track an existing request using its reference and full phone number.

Contact: `+91 84930 02877` | `hello@royalrouteskashmir.com`

## Run locally

Use Node 22.12 or later and a running local PostgreSQL server. On PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted.

1. Run `npm install` (or `npm ci` for clean installs).
2. Create a local PostgreSQL database named `royal_routes_kashmir_db`, for example with `createdb -h 127.0.0.1 -U postgres royal_routes_kashmir_db`. Use your local role and password.
3. Copy `.env.example` to `.env.development.local` and fill in the local database credentials. Keep this file out of version control.
4. Run `npm run setup:local` to create the schema and seed the catalog, destinations, stays, offers, reels, and storefront defaults.
5. In one terminal run `npm run server` (API listens on `127.0.0.1:5000`). In a second terminal run `npm run dev -- --port 8443 --strictPort`. Open [the storefront](http://127.0.0.1:8443/).

If the storefront loads fallback catalog entries while API submissions fail, check [the local API health check](http://127.0.0.1:8443/api/health) and confirm PostgreSQL and `npm run server` are running.

## Scripts

- `npm run dev` — Start the Vite development server.
- `npm run build` — Build the production bundle into `dist/`.
- `npm run preview` — Preview the production build locally.
- `npm run server` — Start the Express API server.
- `npm run setup:local` — Initialize and seed the local PostgreSQL database.
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`).
- `npm run test:local` — Run Playwright end-to-end storefront tests.
- `npm run format` — Format source files with `oxfmt`.

## Deployment

Configure `DATABASE_URL` (and optional `DATABASE_CA_CERT`) in your hosting environment for PostgreSQL connectivity. Verify that row-level security is enabled on customer booking and inquiry tables before exposing the site publicly, and enable search indexing in `.figma/make/site.json` when ready for launch.

## License

Private and proprietary. © Royal Routes Kashmir.
