# Library Book Manager

Full-stack web app for one librarian to manage books, issue them to borrowers and charge a
late fine of **Rs 50 per day**. Visitors get a read-only public site; the librarian logs in at
`/admin`.

| Layer | Tech | Hosting |
|---|---|---|
| `frontend/` | React (Vite) + React Router | Vercel |
| `backend/` | Node.js + Express REST API | Render |
| Database | MongoDB Atlas (Mongoose) | Atlas free cluster |

Full requirements: `SRS.md.pdf`.

## Features

- Public page `/`: book cards, search by title/author, genre filter, available count. Issued
  books show only "Issued" (the backend removes borrower data for visitors).
- Admin `/admin`: login, add / edit / delete books, issue, extend, return, edit borrower,
  late books in red, fine calculation (Pakistan time) and a printable fine slip.
- JWT login, one admin account from environment variables, no signup.

## Run locally

Requirements: Node.js 18+ and a MongoDB Atlas connection string.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # then fill in the values (see below)
npm run hash -- "YourPassword"   # prints ADMIN_PASSWORD_HASH=... -> paste into .env
npm run seed                # optional: 8 sample books (2 issued, 1 late). Deletes existing books!
npm run dev                 # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm run dev                 # http://localhost:5173  (admin: /admin)
```

## Environment variables

**backend/.env** (never commit it)

| Variable | Purpose |
|---|---|
| `PORT` | Server port (Render sets it) |
| `MONGODB_URI` | Atlas connection string |
| `ADMIN_EMAIL` | Librarian login email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash from `npm run hash -- "password"` |
| `JWT_SECRET` | Signs tokens; changing it logs everyone out |
| `FRONTEND_URL` | Live Vercel URL allowed by CORS (`http://localhost:5173` is always allowed) |

**frontend/.env**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend URL (local or the live Render URL) |

## API

All responses are JSON; errors look like `{ "message": "Book not found" }`.
GET endpoints are public (borrower data removed without a token). Every other endpoint needs
`Authorization: Bearer <token>` and returns `401 { "message": "Login required" }` without it.

| Method | URL | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/login` | email, password | 200 `{ token }` | 400, 401, 500 |
| GET | `/api/books` | – | 200 list (with `daysLate`, `fine` for admin) | 500 |
| GET | `/api/books/:id` | – | 200 book | 400, 404, 500 |
| POST | `/api/books` | title, author, genre, publishedYear | 201 book | 400, 500 |
| PUT | `/api/books/:id` | title, author, genre, publishedYear | 200 book | 400, 404, 500 |
| DELETE | `/api/books/:id` | – | 200 `{ message }` | 400 (issued), 404, 500 |
| PATCH | `/api/books/:id/issue` | borrowerName, borrowerPhone, days | 200 book | 400, 404, 500 |
| PATCH | `/api/books/:id/extend` | days | 200 book + `slip` (if late) | 400, 404, 500 |
| PATCH | `/api/books/:id/return` | – | 200 book + `slip` (if late) | 400, 404, 500 |
| PATCH | `/api/books/:id/borrower` | borrowerName, borrowerPhone | 200 book | 400, 404, 500 |

Fine rules: due date = issue date + (days − 1); late days = calendar days after the due date
in Asia/Karachi time; fine = late days × Rs 50, calculated on every request and never stored.

## Deployment

### MongoDB Atlas
1. Create a free (M0) cluster, a database user, and under *Network Access* allow `0.0.0.0/0`.
2. *Connect → Drivers* → copy the connection string, replace `<password>` and add the
   database name (e.g. `.../library?retryWrites=true&w=majority`). This is `MONGODB_URI`.

### Backend on Render
1. New → Web Service → connect the GitHub repo. **Root Directory: `backend`**.
2. Build command `npm install`, start command `npm start`.
3. Environment variables: `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`,
   `FRONTEND_URL` (the Vercel URL, no trailing slash). Render sets `PORT` itself.
4. The free tier sleeps after 15 minutes; the first request can take about 50 seconds.

### Frontend on Vercel
1. Add New → Project → import the repo. **Root Directory: `frontend`** (framework: Vite).
2. Environment variable `VITE_API_URL` = the Render URL (no trailing slash).
3. `frontend/vercel.json` rewrites all paths to `index.html`, so refreshing `/admin` works.
4. After the first deploy, put the final Vercel URL into `FRONTEND_URL` on Render.

## Security notes

- No secret is stored in code; `.env` is git-ignored.
- Write endpoints verify the JWT on the server; the hidden `/admin` URL is not the protection.
- Tokens have no expiry by design. If one leaks, change `JWT_SECRET` on Render.
