# Africa New Life Ministries — Bugesera Branch

A complete, responsive full-stack website for **Africa New Life Ministries – Bugesera Branch**, built with React + Vite on the frontend and Node.js + Express + MongoDB on the backend.

The public website presents the church and its four ministry pillars — **Growing Faith, Educational Sponsorship, Healthy Body, and Community Development** — while the staff dashboard lets approved team members manage programs, gallery photos, news, events, impact metrics, contact messages, users, and website settings.

> **Content authenticity:** the website intentionally leaves contact details, staff/leadership names, news, events, donation details, and unverified statistics blank until the branch supplies verified information. Nothing is invented. Empty sections are hidden from visitors automatically.

---

## Contents

1. [Tech stack](#tech-stack)
2. [Project structure](#project-structure)
3. [Prerequisites (Windows)](#prerequisites-windows)
4. [Backend setup](#backend-setup)
5. [Create the first administrator](#create-the-first-administrator)
6. [Optional demo content seed](#optional-demo-content-seed)
7. [Frontend setup](#frontend-setup)
8. [Run the project](#run-the-project)
9. [Installable phone app (PWA)](#installable-phone-app-pwa)
10. [Admin dashboard and roles](#admin-dashboard-and-roles)
11. [API overview](#api-overview)
12. [Security model](#security-model)
13. [Content policy](#content-policy)
14. [Production notes](#production-notes)
15. [Troubleshooting](#troubleshooting)

---

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, JavaScript (JSX), Tailwind CSS 3, React Router 6, Axios, React Hook Form, Lucide React |
| Backend | Node.js 18+, Express 4, MongoDB Community Server, Mongoose 8 |
| Auth & security | JWT (HTTP-only cookie), bcryptjs, Helmet, CORS, express-rate-limit, express-validator, cookie-parser |
| Uploads | Multer (JPG/PNG/WEBP/GIF only, size limited by `MAX_UPLOAD_MB`) |
| Tooling | dotenv, morgan, nodemon (development) |

---

## Project structure

```
africa-new-life-bugesera/
├── backend/
│   ├── config/           # MongoDB connection
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Auth, roles, validation, uploads, errors
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routers
│   ├── scripts/          # createAdmin.js, seedContent.js
│   ├── uploads/          # Uploaded images served at /uploads/...
│   ├── utils/            # Helpers, default settings, sanitizer
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   ├── icons/        # App icons generated from the official emblem
│   │   ├── images/       # Ministry photographs used across the site
│   │   ├── logo/         # Branch logo
│   │   ├── manifest.webmanifest
│   │   ├── offline.html
│   │   └── sw.js         # Service worker (production only)
│   ├── src/
│   │   ├── components/   # Public UI + admin UI components
│   │   ├── context/      # Auth, toast, site settings
│   │   ├── hooks/        # useFetch, usePageMeta
│   │   ├── pages/        # Public pages
│   │   ├── pages/admin/  # Staff dashboard pages
│   │   ├── pwa/          # Install prompt state
│   │   ├── services/     # Axios API client
│   │   ├── utils/        # Formatting and permission helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites (Windows)

Install the following before starting:

1. **Node.js 18 or newer** — <https://nodejs.org> (LTS installer). Verify:
   ```bat
   node -v
   npm -v
   ```
2. **MongoDB Community Server** — <https://www.mongodb.com/try/download/community>.
   During installation, choose **Install MongoDB as a Service** and leave the default port `27017`.
   The server should then start automatically with Windows.
3. **MongoDB Shell (mongosh)** (optional but useful) to confirm the database is reachable.

Confirm MongoDB is running:

```bat
mongosh --eval "db.runCommand({ ping: 1 })"
```

Expected output includes `{ ok: 1 }`.

If the service does not start automatically:

```bat
net start MongoDB
```

---

## Backend setup

Open **Command Prompt** or **PowerShell** and go to the backend folder:

```bat
cd africa-new-life-bugesera\backend
```

### 1. Install dependencies

```bat
npm install
```

### 2. Create the environment file

Copy the example file and open it in a text editor:

```bat
copy .env.example .env
```

Then edit `.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/africa_new_life_bugesera
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_UPLOAD_MB=8
```

Generate a strong `JWT_SECRET` (run in the same folder):

```bat
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Paste the output as the value of `JWT_SECRET`. At least 64 random characters are recommended.

> Never commit the real `.env` file. It is already excluded by `.gitignore`. `server.js` refuses to start if `JWT_SECRET` is missing.

### 3. Start the backend

```bat
npm run dev
```

You should see:

```
[server] API running at http://localhost:5000
[server] Health check: http://localhost:5000/api/health
```

Check it in a browser: <http://localhost:5000/api/health> → `{ "status": "ok", "database": "connected" }`.

For a production-style start without nodemon:

```bat
npm start
```

---

## Create the first administrator

Public registration is intentionally disabled, so the first Super Admin is created from the command line. **No default password exists anywhere in the code.**

With the backend `.env` configured, run:

```bat
cd africa-new-life-bugesera\backend
npm run create-admin
```

The prompt asks for:

- Full name
- Username (3–40 characters: letters, numbers, dots, dashes, underscores)
- Email
- Password (hidden input, at least 10 characters, with at least one letter and one number)

The password is hashed with bcrypt before saving; the plain password is never stored or logged.

### Non-interactive option

For scripted setups, provide the credentials as environment variables (Command Prompt):

```bat
set ADMIN_FULL_NAME=First Last
set ADMIN_USERNAME=admin
set ADMIN_EMAIL=admin@example.org
set ADMIN_PASSWORD=UseYourOwnStrongPassword123
npm run create-admin
```

PowerShell:

```powershell
$env:ADMIN_FULL_NAME="First Last"
$env:ADMIN_USERNAME="admin"
$env:ADMIN_EMAIL="admin@example.org"
$env:ADMIN_PASSWORD="UseYourOwnStrongPassword123"
npm run create-admin
```

The script refuses to overwrite an existing email or username.

After signing in, change the password from **Admin → Users** if the initial password was shared with anyone.

---

## Optional demo content seed

To populate **published programs, gallery photos, and one verified impact metric** (the 1,700+ sponsored students figure from the official Africa New Life Bugesera community profile):

```bat
cd africa-new-life-bugesera\backend
npm run seed
```

The seed script is safe to re-run: it skips collections that already contain documents. It deliberately leaves **news, events, contact details, leadership, and giving details empty** for the branch to fill in with verified information.

---

## Frontend setup

Open a **second** terminal window:

```bat
cd africa-new-life-bugesera\frontend
npm install
copy .env.example .env
```

`frontend/.env` should contain:

```env
VITE_API_URL=/api
```

In development, Vite proxies `/api` and `/uploads` to `http://localhost:5000` (see `vite.config.js`). Because the browser only talks to the Vite origin, the session cookie stays first-party whether the site is opened at `localhost`, `127.0.0.1`, or a LAN address.

If your backend runs on a different port, update the proxy targets in `vite.config.js` and restart the dev server. If the API is hosted on a separate domain, set `VITE_API_URL` to the full API URL instead (for example `https://api.example.org/api`).

> Only `VITE_*` values are exposed to the browser. Never put secrets here — there are none to put.

---

## Run the project

On Windows, double-click **`start-dev.bat`** in the project root. It installs missing dependencies, opens two terminal windows (backend and frontend), and launches the public site at <http://localhost:5173>.

To start them manually, use two terminals:

| Terminal | Command | URL |
| --- | --- | --- |
| Backend | `cd backend` → `npm run dev` | <http://localhost:5000> |
| Frontend | `cd frontend` → `npm run dev` | <http://localhost:5173> |

Open the public website at **<http://localhost:5173>** and the staff dashboard at **<http://localhost:5173/admin>**.

### Session cookies in development

The login session is stored in an HTTP-only cookie. The Vite proxy keeps all requests same-origin, so signing in works at `http://localhost:5173`, `http://127.0.0.1:5173`, or a LAN address.

If you change `frontend/.env` or `vite.config.js`, restart the frontend dev server and refresh the browser. If a previous sign-in left an old cookie behind, clear the site's cookies for that host and sign in again.

To build the frontend for deployment:

```bat
cd africa-new-life-bugesera\frontend
npm run build
```

The production files are written to `frontend/dist/`.

---

## Installable phone app (PWA)

The public site is a progressive web app: visitors can add it to their phone or computer home screen with no app store and no separate download. A floating **Get the app** button stays at the bottom-right of every public page until dismissed, and an install card sits above the footer. The floating button triggers the browser's native prompt when available or scrolls to the card's device-specific steps otherwise; it hides itself while the card is on screen so it never covers the steps.

- **Android / Chrome / Edge** — the browser's native install prompt appears; the card's **Install app** button triggers it.
- **iPhone / iPad** — Safari → **Share** → **Add to Home Screen**. The card shows these steps automatically when native prompting is unavailable.
- **Installed app** — opens full screen, uses the ANLM emblem icon, and keeps pages already visited available offline.
- **Offline** — the service worker stores public pages and static files. It never caches `/api`, `/admin`, or `/uploads`; staff data is always fetched live.

Install prompts require a **secure context** (HTTPS, or `http://localhost`). The development server does not register the service worker, so test the install flow with a production build:

```bat
cd frontend
npm run build
npm run preview
```

Open <http://localhost:4173>, then use the address-bar install icon. To install on a physical phone, the site must be served over HTTPS — open the deployed production domain on the phone. A plain `http://192.168.x.x` LAN address cannot trigger installation; for a quick trial, deploy the built `dist/` to an HTTPS host or put a tunnelling tool in front of `npm run preview`.

Service worker files:

- `public/manifest.webmanifest` — app name, colors, icons, and shortcuts to Give, Programs, and Contact.
- `public/sw.js` — network-first public pages with offline fallback, cache-first static assets. Bump `VERSION` after changing cached assets so installed devices receive the update.
- `public/offline.html` — branded offline page shown when a page is unavailable.
- `public/icons/` — 192 px, 512 px, maskable, Apple touch, and favicon images derived from the official branch emblem.

---

## Admin dashboard and roles

Sign in at `/admin/login` with the account created by `npm run create-admin`.

| Capability | Super Admin | Branch Admin | Content Editor |
| --- | :---: | :---: | :---: |
| Dashboard overview | ✔ | ✔ | ✔ |
| Manage gallery | ✔ | ✔ | ✔ (create/update) |
| Manage news | ✔ | ✔ | ✔ (create/update) |
| Manage events | ✔ | ✔ | ✔ (create/update) |
| Manage programs | ✔ | ✔ | ✖ |
| Manage impact metrics | ✔ | ✔ | ✖ |
| Read / archive contact messages | ✔ | ✔ | ✖ |
| Manage users | ✔ | ✖ | ✖ |
| Website settings | ✔ | ✖ | ✖ |
| Delete content | ✔ | ✔ | ✖ |

Role rules are enforced on **both** the React routes and the Express API — hiding a button is never the only protection.

### Dashboard sections

- **Dashboard** — live counts from MongoDB, recent messages and activities.
- **Programs** — create, edit, reorder, feature, publish/draft, delete.
- **Gallery** — upload photos (image file or URL), categorize, caption, publish/draft, delete.
- **News** — write and publish articles with slugs and cover images.
- **Events** — upcoming and past events with dates, times, locations, and featured images.
- **Impact** — verified statistics shown on the public site; empty means hidden.
- **Messages** — inquiries submitted from Contact, Child Sponsorship, and Newsletter forms; mark read, archive, or delete. Reply opens Gmail, the default mail app, or copies the sender's address (the site does not send email on your behalf).
- **Users** — create staff accounts, change roles, deactivate, reset passwords.
- **Settings** — branch identity, logo, homepage hero slides, about/vision/mission, leadership, social links, giving details, footer.

Drafts are hidden from all public endpoints and only visible to signed-in staff (`?all=true`).

---

## API overview

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/health` | Public |
| POST | `/auth/login` | Public (rate limited) |
| POST | `/auth/logout` | Public |
| GET | `/auth/me` | Signed-in staff |
| GET | `/programs`, `/programs/:idOrSlug` | Public (published only) |
| POST/PUT/DELETE | `/programs[/:id]` | Super Admin, Branch Admin |
| GET | `/gallery`, `/gallery/:id` | Public (published only) |
| POST/PUT/DELETE | `/gallery[/:id]` | All roles; delete restricted |
| GET | `/news`, `/news/:slug` | Public (published only) |
| POST/PUT/DELETE | `/news[/:id]` | All roles; delete restricted |
| GET | `/events`, `/events/:idOrSlug` | Public (published only) |
| POST/PUT/DELETE | `/events[/:id]` | All roles; delete restricted |
| GET | `/impact` | Public (visible only) |
| POST/PUT/DELETE | `/impact[/:id]` | Super Admin, Branch Admin |
| POST | `/messages` | Public (rate limited, honeypot field) |
| GET/PUT/DELETE | `/messages[/:id]` | Super Admin, Branch Admin |
| GET/POST/PUT/DELETE | `/users[/:id]` | Super Admin only |
| GET | `/settings` | Public |
| PUT | `/settings` | Super Admin only |
| GET | `/stats` | Signed-in staff |
| POST | `/uploads` | Signed-in staff (multipart `image`) |

Public API responses never include password hashes or private staff data.

---

## Security model

- **Passwords** — hashed with bcrypt (cost 12). `passwordHash` is `select: false` and stripped from JSON output.
- **Sessions** — signed JWTs delivered in an `httpOnly` cookie (`SameSite=Lax` in development, `SameSite=None; Secure` in production), 7-day expiry, `path=/`.
- **Authorization** — `protect` verifies the JWT and account status; `requireSuperAdmin` / `requireContentAdmin` guard privileged routes. There is no public registration.
- **Input validation** — every write endpoint validates and sanitizes input with express-validator; request bodies are capped at 1 MB.
- **Rate limiting** — login is limited to 10 attempts per 15 minutes (successful attempts excluded); public message/newsletter submissions are limited per IP.
- **HTTP headers** — Helmet with cross-origin resource policy configured for uploaded images.
- **CORS** — only `CLIENT_URL` origins are allowed in production; localhost defaults in development, with credentials enabled.
- **Uploads** — MIME type allow-list (JPG, PNG, WEBP, GIF), randomized filenames, single file per request, size limited by `MAX_UPLOAD_MB` (8 MB default).
- **No secrets in the frontend** — the browser only knows `VITE_API_URL`; the JWT secret and database URI stay on the server.
- **No localStorage database** — all content lives in MongoDB; the browser stores no site data beyond the HTTP-only session cookie.

---

## Content policy

This project follows strict authenticity rules:

- **Do not publish invented information.** Contact details, staff names, church leadership, events, donation records, sponsorship numbers, and statistics must be entered by the branch from verified sources.
- **Impact statistics** are displayed only if a staff member adds a verified metric in **Admin → Impact**. The seeded 1,700+ sponsored students figure is attributed to the official Africa New Life Bugesera profile; all other figures must be verified before publication.
- **Children's privacy** — do not publish children's private information, identifying details, or photographs without appropriate authorization and consent.
- **Giving** — online payment processing is not enabled. The Give page collects no card data and only shows bank/mobile details after a Super Admin enters them in Website Settings. Until then, it explains that giving details are available from the branch office.
- **Empty content stays hidden** — blank contact details, empty giving details, missing leadership, and empty news/events sections are automatically omitted from the public site rather than filled with placeholders.

Before launch, review every page and replace placeholder-free blank fields with the branch's verified information.

---

## Production notes

1. **Build the frontend**
   ```bat
   cd frontend
   npm run build
   ```
   Serve `frontend/dist` with any static host (Nginx, IIS, Vercel, Netlify) or from Express.

   With the default `VITE_API_URL=/api`, serve the API on the same origin and reverse-proxy `/api` and `/uploads` to Express. If the API is on a separate domain, set `VITE_API_URL=https://api.example.org/api` before building, add that origin to `CLIENT_URL`, and keep HTTPS enabled so the `SameSite=None; Secure` cookie is accepted.

2. **Backend environment**
   ```env
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/africa_new_life_bugesera
   JWT_SECRET=<long random value>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=https://your-real-domain.example
   MAX_UPLOAD_MB=8
   ```
   - Set `CLIENT_URL` to the exact production origin (comma-separate multiple origins if needed).
   - Serve the site over **HTTPS**. In production the auth cookie is `Secure` + `SameSite=None`, which browsers require to be sent over HTTPS.
   - Place the API behind a reverse proxy that preserves `X-Forwarded-*` headers (the app already trusts one proxy hop).

3. **Uploads** — `backend/uploads/` must be writable and persisted (not on ephemeral storage). Serve it through the API (`/uploads/...`) or copy it to your static host.

4. **MongoDB** — use authentication and a dedicated database user in production; back up the `africa_new_life_bugesera` database regularly.

5. **Checklist before launch**
   - [ ] `JWT_SECRET` replaced and never committed.
   - [ ] First Super Admin created and password changed after sign-in.
   - [ ] Verified contact details and service times entered in Settings.
   - [ ] Leadership names and photos added with consent.
   - [ ] Impact metrics verified and documented.
   - [ ] Giving details approved by branch leadership.
   - [ ] Tested over HTTPS at the real domain (login, forms, uploads).

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `JWT_SECRET is missing` on start | Copy `.env.example` to `.env` and set a real secret. |
| Backend exits with a MongoDB error | MongoDB service is not running. Run `net start MongoDB` or start it from Services. |
| Frontend shows "Unable to connect to the server" | Backend is not running on port 5000, or the Vite proxy target is wrong. Check <http://localhost:5000/api/health> and <http://localhost:5173/api/health>. |
| Login succeeds but redirects back to login | Restart the frontend after changing `.env`/`vite.config.js`, clear old site cookies, then sign in again. Verify `/api/health` responds through the frontend origin, not just port 5000. |
| Login blocked after repeated attempts | Rate limit: wait 15 minutes, or restart the backend in development. |
| Images upload but do not display | Confirm the backend is running and `backend/uploads/` is writable; images are served from `http://localhost:5000/uploads/...`. |
| Port already in use | Stop the process using port 5000/5173, or change `PORT` (backend) / `server.port` in `vite.config.js` (frontend) and update `VITE_API_URL`/`CLIENT_URL`. |
| Install card shows steps instead of an Install button | The browser did not offer a native prompt. Use the production build (`npm run build` + `npm run preview`) over HTTPS or localhost, and Chrome/Edge on Android or desktop; iPhone uses Safari's Add to Home Screen. |
| Installed app shows old pages | The service worker is serving its cache. Reload once while online, or bump `VERSION` in `public/sw.js` and redeploy. |
| `create-admin` says no interactive terminal | Run it in a normal terminal, or supply `ADMIN_*` environment variables. |
| Seed script skips content | It only inserts into empty collections — this is intentional to avoid overwriting real content. |

---

## License / ownership

Built for **Africa New Life Ministries – Bugesera Branch**. Ministry photographs, the logo, and written content belong to the branch and Africa New Life Ministries and should only be published with authorization.
