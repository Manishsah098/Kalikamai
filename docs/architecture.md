# System Architecture — Kalikamai Youth Society v2.0

## High-Level Overview

The modernized **Kalikamai Youth Society** platform is structured as a clean monorepo separating the React frontend, Express REST API backend, PostgreSQL database layer (via Prisma ORM), and documentation.

```
Browser (Public & Admin Users)
        │
        ▼
React 18 + Vite SPA (Vercel)
  • Tailwind CSS design system
  • React Router DOM v6 (code-split routes)
  • Axios client (withCredentials + CSRF header)
  • React Hook Form + Zod validation
        │  HTTPS REST API (/api/v1/*)
        ▼
Express.js API Backend (Render / Railway)
  Routes → Middleware → Controllers → Services → Prisma ORM
  • Helmet, CORS allowlist, Rate Limiting
  • HTTP-only DB-backed Sessions + Double-submit CSRF
  • Role-Based Access Control (RBAC)
  • Zod validation + HTML sanitization
  • Multer + Cloudinary media pipeline
  • Centralized Error Handling + Audit Logging
        │                        │
        ▼                        ▼
PostgreSQL (Managed)       Cloudinary CDN
```

## Monorepo Layout

- `frontend/` — React SPA (public website + protected admin control suite)
- `backend/` — Independent versioned REST API (`/api/v1`)
- `docs/` — Architecture, Database, API, and Deployment guides
- Legacy files (`server.js`, `db.js`, `views/`, `*.html`, `database.sqlite`) are preserved untouched for safe migration verification and rollback reference.

## Security Model

1. **Password Hashing**: `bcryptjs` (cost factor 12).
2. **Session Management**: Cryptographically random opaque tokens hashed with SHA-256 before storage in PostgreSQL `sessions` table; transmitted only via `HttpOnly`, `SameSite`, `Secure` (in production) cookies.
3. **CSRF Protection**: Double-submit token (`kys_csrf` cookie + `X-CSRF-Token` header) enforced on all authenticated state-changing requests.
4. **RBAC**: Five system roles (`SUPER_ADMIN`, `ADMIN`, `EDITOR`, `HR_MANAGER`, `VIEWER`) mapped to granular permissions (`module:action`).
5. **Input & Output Hygiene**: Zod validation on every request body; `sanitize-html` on server rich HTML content; `DOMPurify` before rendering HTML in React; CSV formula-injection neutralization on exports.
6. **Rate Limiting**: Tiered limits across API (`200/15m`), authentication (`10/15m`), and public forms (`20/15m`).
7. **Audit Logging**: Sensitive admin operations (login, logout, password changes, CRUD, CSV exports, user/role updates) are logged to `audit_logs`.
