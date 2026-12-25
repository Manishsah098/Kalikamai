# Deployment Guide

## Recommended Production Stack

- **Frontend**: Vercel (`frontend/` root directory)
- **Backend**: Render or Railway (`backend/` root directory, or `backend/Dockerfile`)
- **Database**: Managed PostgreSQL (Neon, Supabase, Render Postgres, or Railway Postgres)
- **Media Storage**: Cloudinary

## 1. Provision PostgreSQL

Create a managed PostgreSQL database and copy its connection string (`DATABASE_URL`).

## 2. Deploy Backend (Render / Railway)

- Root Directory: `backend`
- Build Command: `npm ci && npx prisma generate`
- Start Command: `npx prisma migrate deploy && node src/server.js`
- Health Check Path: `/health`

### Required Backend Environment Variables

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://...
CLIENT_ORIGIN=https://your-frontend.vercel.app
CORS_ORIGINS=https://your-frontend.vercel.app
SESSION_SECRET=<64-char random hex string>
COOKIE_SECURE=true
COOKIE_SAME_SITE=none
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=kalikamai-youth-society
```

> **Note on Cross-Domain Cookies**: When Vercel frontend and Render/Railway backend are on different domains, set `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` (both require HTTPS).

After the first deploy, run once in the backend shell:
```bash
npm run db:seed
npm run db:migrate-sqlite   # if migrating legacy database.sqlite data
```

## 3. Deploy Frontend (Vercel)

- Root Directory: `frontend`
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

### Required Frontend Environment Variables

```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api/v1
VITE_ASSET_BASE_URL=
VITE_SITE_URL=https://your-frontend.vercel.app
```

SPA routing rewrites and security headers are pre-configured in `frontend/vercel.json`.

## 4. Verify Production

1. Visit `https://your-backend.onrender.com/health` and confirm `status: "ok"`.
2. Visit your Vercel URL and confirm homepage, news, projects, team, and forms load from the live API.
3. Log in at `/admin/login` and verify image uploads go to Cloudinary (`provider: cloudinary`).
