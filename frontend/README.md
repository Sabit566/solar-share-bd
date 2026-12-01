# SolarShare Frontend

React SPA for the SolarShare community solar marketplace — customers browse and
subscribe to solar energy shares, providers manage listings and earnings, and
admins moderate the platform.

## Stack

- **React 19** + TypeScript
- **Vite 8** (dev server + build)
- **Tailwind CSS 4** (via `@tailwindcss/vite`)
- **React Router 7** — role-guarded routes (`RequireAuth`)
- **Lucide React** icons, `clsx` + `tailwind-merge`

## Setup

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:3001 in .env
npm run dev
```

Runs on `http://localhost:5173`. The frontend sends API requests to the origin
configured by `VITE_API_BASE_URL` (for local development, use the local backend
origin shown above).

The backend must be running (`cd backend && npm run dev`) for login and all
data features.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) + production build to `dist/` |
| `npm run test` | Type-check only (`tsc -b --noEmit`) |
| `npm run lint` | Oxlint |
| `npm run preview` | Preview the production build |

## Structure

```
src/
├── api/            # Typed API clients per domain (auth, solar, subscriptions, ...)
├── components/     # Shared UI: common/, layout/, search/, solar/, subscription/
├── context/        # AuthContext, BookingContext, ToastContext
├── pages/
│   ├── public/     # Landing, search results, listing details
│   ├── auth/       # Login, signup
│   ├── customer/   # Dashboard, subscriptions, favorites, messages, notifications
│   ├── provider/   # Dashboard, listings, create listing
│   ├── admin/      # Dashboard, users, listings
│   └── shared|user # Profile, settings
└── types/          # API/domain TypeScript types
```

## Roles & routing

Routes are guarded client-side by role (`RequireAuth roles={[...]}`); the
backend enforces authorization independently.

| Area | Roles |
|------|-------|
| Public pages (`/`, `/search`, `/solar/:id`) | Anyone |
| Checkout, subscription confirmation | `CUSTOMER`, `ADMIN` |
| `/customer/*` | `CUSTOMER` |
| `/provider/*` | `PROVIDER` |
| `/admin/*` | `ADMIN` |
| Profile, messages, notifications | Any authenticated user |

## Notes

- All prices are displayed in **BDT (৳)**.
- Photos are plain URLs — there is no upload flow.
- Disputes and reports are API-only for now; there are no dedicated UI pages yet (see `docs/SRS.md` §3.7).
