# BlogSphere

A modern, AI-assisted multimedia content-sharing and discovery platform.
**Status: Phase 1 of 8 complete** — project architecture, design system, and
full authentication (register / login / logout / protected routes / session
persistence).

Build phases (per project plan):

1. ✅ Authentication + project architecture + UI foundation
2. ⬜ Posts + image/video upload
3. ⬜ Likes + comments + bookmarks
4. ⬜ Profiles + follow system + search + categories + tags
5. ⬜ Trending + For You recommendations
6. ⬜ AI features
7. ⬜ Polls + notifications + badges/streaks
8. ⬜ Responsive polish + dark mode refinement + full testing pass

---

## Folder structure

```text
blogsphere/
├── server/
│   ├── config/db.js
│   ├── controllers/authController.js
│   ├── middleware/{authMiddleware,errorMiddleware}.js
│   ├── models/User.js
│   ├── routes/authRoutes.js
│   ├── uploads/            (created for Phase 2 media uploads)
│   ├── utils/generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── client/
    ├── src/
    │   ├── components/{Navbar,ProtectedRoute,ThemeToggle}.jsx
    │   ├── context/{AuthContext,ThemeContext}.jsx
    │   ├── pages/{Landing,Login,Register,Home}.jsx
    │   ├── services/{api,authService}.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

## Design system

- **Colors:** primary `#5850EC` (Signal Indigo), accent `#00C2A8` (Pulse
  Teal), light background `#FAFAFC`, dark background `#0E0E16`. Full token
  set lives in `client/tailwind.config.js`.
- **Type:** Sora for headings/display, Inter for body — loaded via Google
  Fonts in `client/index.html`.
- **Components:** shared `.card`, `.btn-primary`, `.btn-secondary`,
  `.btn-accent`, `.input`, `.label` utility classes in `client/src/index.css`
  so every future page stays visually consistent without repeating styles.
- **Dark mode:** class-based (`darkMode: "class"` in Tailwind config),
  toggled by `ThemeContext` and persisted in `localStorage`.

## Authentication strategy (the part that broke last time)

One consistent strategy, used everywhere:

- Backend issues a JWT on register/login, returned as
  `{ success, message, data: { token, user } }`.
- Frontend stores the token in `localStorage` under `blogsphere_token` and
  attaches it via an **axios request interceptor** (`src/services/api.js`) —
  the only place headers get attached, so there's no chance of a route
  forgetting to send the token.
- On every app load, `AuthContext` calls `GET /api/auth/me` with the stored
  token to **validate** it against the backend before trusting it. If it's
  expired or invalid, the session is cleared automatically (also handled by
  a response interceptor that reacts to any `401`).
- `ProtectedRoute` waits for that validation (`initializing`) to finish
  before deciding whether to redirect — this is what prevents the "flashes
  to /login even though I'm logged in" bug, and what makes **login work
  again immediately after logout**, since logout fully clears
  `localStorage` + React state and login writes a clean new token/user pair.

## Installation

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB) and its connection string

### Backend

```bash
cd server
npm install
cp .env.example .env
# edit .env: paste your MongoDB Atlas connection string into MONGO_URI,
# and set a long random string for JWT_SECRET
npm run dev
```

Runs on `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:5173`.

## Environment variables

**server/.env**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=          # your MongoDB Atlas connection string
JWT_SECRET=          # any long random string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
AI_API_KEY=          # added in Phase 6
```

**client/.env**
```env
VITE_API_URL=http://localhost:5000/api
```

## API (Phase 1)

| Method | Endpoint          | Auth | Description                          |
|--------|-------------------|------|---------------------------------------|
| POST   | /api/auth/register| No   | Create account, returns token + user  |
| POST   | /api/auth/login   | No   | Log in, returns token + user          |
| GET    | /api/auth/me      | Yes  | Validate token, return current user   |
| GET    | /api/health       | No   | Health check                          |

## Phase 1 test checklist

- [ ] `npm run dev` starts cleanly in both `server/` and `client/`
- [ ] Register a new account → redirected to home, name shown in navbar
- [ ] Refresh the page while logged in → still logged in (no flash to login)
- [ ] Log out → redirected to login, navbar shows Log in / Sign up
- [ ] Log in again with the same account → home page loads correctly
- [ ] Try visiting `/` directly while logged out → see the landing page, not
      a broken protected page
- [ ] Toggle dark mode → applies consistently across navbar, cards, forms
- [ ] Try registering with an already-used email → clear error message
- [ ] Try logging in with a wrong password → clear error message

## Known limitations (Phase 1)

- No posts, media, likes, comments, search, or AI yet — those are Phases
  2–7.
- Profile page/edit not built yet (Phase 4).
- This was generated in an offline sandbox, so `npm install` and the live
  MongoDB connection have not been executed here — please run the test
  checklist above locally and report back anything that breaks.

## Next up: Phase 2

Post model + controller + routes, Multer image/video upload with
validation, Create Post page, PostCard component, and the post details
page.
