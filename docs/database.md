# Database Architecture & Migration Guide

## PostgreSQL Schema (Prisma ORM)

The normalized PostgreSQL schema (`backend/prisma/schema.prisma`) models 18 entities:

| Domain | Models |
|---|---|
| **Auth & RBAC** | `Role`, `Permission`, `RolePermission`, `User`, `Session`, `PasswordResetToken`, `AuditLog` |
| **Content & Media** | `Category`, `Media`, `Post`, `Project` |
| **Organization** | `Department`, `Member` |
| **Engagement** | `Vacancy`, `JobApplication`, `Volunteer`, `Contact`, `Setting` |

Initial SQL migration: `backend/prisma/migrations/20261225000000_init/migration.sql`.

## Safe Migration from Legacy SQLite

The original `database.sqlite` file is **never modified or deleted**. It contains:

- `users`: 1 record
- `posts`: 22 records (`news`, `project`, `impact`, `work`)
- `members`: 16 records
- `volunteers`: 5 records
- `contacts`: 4 records
- `vacancies`: 0 records
- `settings`: 1 record

### Migration Steps

1. Set `DATABASE_URL` in `backend/.env` to your target PostgreSQL database.
2. Apply Prisma migrations:
   ```bash
   cd backend
   npx prisma migrate deploy
   ```
3. Seed roles, permissions, categories, departments (and optionally initial admin via env vars):
   ```bash
   npm run db:seed
   ```
4. Preview the SQLite migration safely (no writes):
   ```bash
   npm run db:migrate-sqlite:dry
   ```
5. Execute the idempotent live migration (uses `legacyId` upserts and preserves bcrypt hashes):
   ```bash
   npm run db:migrate-sqlite
   ```
6. Verify row counts in PostgreSQL match the legacy SQLite database before archiving `database.sqlite`.

## Provisioning an Initial Admin (Without Hardcoded Passwords)

Set these environment variables temporarily when running `npm run db:seed`:

```env
INITIAL_ADMIN_EMAIL=admin@kalikamaiyouthsociety.org.np
INITIAL_ADMIN_NAME=System Administrator
INITIAL_ADMIN_PASSWORD=Choose-A-Strong-Password-123!
```
