# MPMS – Minimal Project Management System

A full-stack project management system with role-based access control. Admins create and manage projects, sprints, tasks, and teams. Users track assigned work, log time, and monitor personal progress.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js · Express 5 · TypeScript · Prisma 7 · PostgreSQL |
| Auth | JWT (access + refresh tokens) · bcrypt · httpOnly cookies |
| Frontend | Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 |
| State | Zustand (with persist middleware) |
| Forms | React Hook Form + Zod |
| UI | shadcn/ui · Lucide React · Recharts |
| HTTP | Axios (with interceptors for token refresh) |

---

## Project Structure

```
Task Of DataPollex/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Database models
│   │   └── seed.ts              # Dummy data seed
│   ├── src/
│   │   ├── config/              # env, db (Prisma+adapter), logger
│   │   ├── middleware/          # auth, error handler, zod validation
│   │   ├── routes/
│   │   │   └── auth/            # register, login, logout, refresh, /me
│   │   ├── utils/               # ApiError, catchAsync, response helpers
│   │   ├── types/               # Express Request augmentation
│   │   ├── app.ts               # Express app (CORS, helmet, routes)
│   │   └── server.ts            # Server startup + graceful shutdown
│   ├── .env                     # Environment variables
│   └── prisma.config.ts         # Prisma 7 config (datasource URL)
│
└── frontend/
    ├── app/
    │   ├── (auth)/              # Login · Register (centered layout)
    │   ├── admin/               # Admin dashboard + sidebar layout
    │   │   └── dashboard/
    │   └── dashboard/           # User panel
    ├── components/ui/           # shadcn components (button, card, etc.)
    ├── src/
    │   ├── lib/axios.ts         # Axios instance + refresh interceptor
    │   ├── services/            # authService (login/register/logout/me)
    │   ├── store/               # Zustand auth store (persisted)
    │   ├── types/               # Shared TypeScript types
    │   ├── constants/           # API routes, labels
    │   ├── utils/               # formatDate, getInitials, getErrorMessage
    │   └── providers/           # Root providers (AuthInitializer, Toaster)
    ├── proxy.ts                 # Next.js 16 route protection (replaces middleware.ts)
    └── .env.local               # NEXT_PUBLIC_API_URL
```

---

## Authentication & Authorization

### Flow
1. User submits login/register form
2. Backend validates credentials, signs JWT pair (15 min access · 7 day refresh)
3. Tokens set as **httpOnly cookies** + access token returned in JSON body
4. A non-httpOnly `user_role` cookie enables frontend route protection
5. Frontend stores user + token in **Zustand** (persisted to localStorage)
6. Axios interceptor auto-refreshes expired access tokens using the refresh cookie
7. `proxy.ts` (Next.js 16) protects all routes — unauthenticated → `/login`, non-admin → redirected from `/admin/*`

### Roles
| Role | Access |
|------|--------|
| `ADMIN` | Full access to `/admin/*` (projects, sprints, tasks, teams, reports) |
| `USER` | Access to `/dashboard` (my tasks, time logging, personal progress) |

### Auth Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/register` | Create account, returns JWT pair |
| `POST` | `/api/v1/auth/login` | Authenticate, returns JWT pair |
| `POST` | `/api/v1/auth/logout` | Invalidate refresh token, clear cookies |
| `POST` | `/api/v1/auth/refresh` | Rotate refresh token, issue new access token |
| `GET` | `/api/v1/auth/me` | Get current user (requires auth) |

---

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ (database: `mpms`)

### 1. Database setup

Create the database:
```sql
CREATE DATABASE mpms;
```

### 2. Backend

```bash
cd backend

# Install dependencies (already done)
npm install

# Run migrations
npm run prisma:migrate

# Generate Prisma client
npm run prisma:generate

# Seed dummy data
npm run prisma:seed

# Start dev server (port 5000)
npm run dev
```

The backend `.env` is pre-configured. Adjust `DATABASE_URL` if your PostgreSQL credentials differ.

### 3. Frontend

```bash
cd frontend

# Install dependencies (already done)
npm install

# Start dev server (port 3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@mpms.dev` | `Admin@123456` |
| Admin | `bob.admin@mpms.dev` | `Admin@123456` |
| User | `carol@mpms.dev` | `User@123456` |
| User | `dave@mpms.dev` | `User@123456` |
| User | `eve@mpms.dev` | `User@123456` |

---

## Database Schema

```
User ──< ProjectMember >── Project ──< Sprint ──< Task ──< TimeLog
 │                           │
 └──< TeamMember >─── Team ──┘ (Team belongs to Project)
 │
 └──< RefreshToken
```

**Key models:** `User` · `Project` · `ProjectMember` · `Team` · `TeamMember` · `Sprint` · `Task` · `TimeLog` · `RefreshToken`

---

## Environment Variables

### Backend (`backend/.env`)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/mpms"
PORT=5000
NODE_ENV=development
JWT_ACCESS_SECRET=<strong-random-secret>
JWT_REFRESH_SECRET=<different-strong-secret>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

---

## API Health Check

```bash
curl http://localhost:5000/health
# {"status":"ok","timestamp":"..."}
```

---

## Notes

- **Prisma 7**: Uses `@prisma/adapter-pg` driver adapter — the `datasource` URL lives in `prisma.config.ts`, not `schema.prisma`
- **Next.js 16**: `middleware.ts` is deprecated; route protection uses `proxy.ts` with a named `proxy` export
- **Token refresh**: Fully automatic — Axios queues failed requests during refresh and replays them
- **Role cookies**: A non-httpOnly `user_role` cookie enables `proxy.ts` to guard admin routes without decoding the JWT
