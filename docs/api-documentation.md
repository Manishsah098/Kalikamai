# REST API Documentation (`/api/v1`)

All endpoints return JSON envelopes:

- **Success**: `{ "success": true, "message": "...", "data": ..., "meta": { "pagination": { ... } } }`
- **Error**: `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`

Protected endpoints require the `kys_session` HTTP-only cookie and, for mutations (`POST`/`PUT`/`PATCH`/`DELETE`), the `X-CSRF-Token` header matching the `kys_csrf` cookie.

## Health
- `GET /health` — Platform health check
- `GET /api/v1/health` — Versioned health check

## Authentication (`/api/v1/auth`)
- `GET /csrf` — Issue CSRF token cookie
- `POST /login` — Authenticate with `{ email, password }`
- `POST /logout` — Destroy session and clear cookies
- `GET /me` — Current authenticated user profile & permissions
- `POST /change-password` — Update password and revoke other sessions
- `POST /forgot-password` — Generate secure password reset token
- `POST /reset-password` — Reset password with `{ token, newPassword }`

## Public Content & Metadata
- `GET /posts` — Paginated list (`type`, `status`, `categoryId`, `search`, `featured`, `page`, `limit`)
- `GET /posts/:id` — Get by ID, slug, or legacy numeric ID
- `GET /projects` — Paginated list (`projectStatus`, `status`, `search`, `page`, `limit`)
- `GET /projects/:id` — Get single project
- `GET /members` — Active team roster (`leadership=true`, `departmentId`, `search`)
- `GET /members/:id` — Single member
- `GET /vacancies` — Active job openings
- `GET /meta/categories`, `GET /meta/departments`, `GET /meta/public-stats`

## Public Submissions
- `POST /volunteers` — Register as a volunteer
- `POST /contacts` — Submit contact inquiry
- `POST /applications` — Submit job application for an active vacancy

## Admin Endpoints (RBAC Protected)
- **Posts**: `POST /posts`, `PUT /posts/:id`, `PATCH /posts/:id/status`, `DELETE /posts/:id`
- **Projects**: `POST /projects`, `PUT /projects/:id`, `DELETE /projects/:id`
- **Members**: `POST /members`, `PUT /members/:id`, `DELETE /members/:id`
- **Vacancies**: `POST /vacancies`, `PUT /vacancies/:id`, `DELETE /vacancies/:id`
- **Applications**: `GET /applications`, `PATCH /applications/:id/status`, `DELETE /applications/:id`
- **Volunteers**: `GET /volunteers`, `GET /volunteers/:id`, `PATCH /volunteers/:id/status`, `DELETE /volunteers/:id`, `GET /volunteers/export/csv`
- **Contacts**: `GET /contacts`, `GET /contacts/:id`, `PATCH /contacts/:id/status`, `DELETE /contacts/:id`
- **Media**: `GET /media`, `POST /media/upload` (`multipart/form-data`, field `image`), `DELETE /media/:id`
- **Dashboard & Audit**: `GET /admin/dashboard/stats`, `GET /admin/dashboard/recent-activity`, `GET /admin/dashboard/audit-logs`
- **Users & RBAC**: `GET /users`, `POST /users`, `PUT /users/:id`, `DELETE /users/:id`, `GET /users/roles`, `GET /users/permissions`, `PUT /users/roles/:id/permissions`
