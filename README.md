# 🌿 Kalikamai Youth Society Web Platform v2.0

<div align="center">

[![Kalikamai Logo](assets/logo.jpeg)](https://github.com/Manishsah098/Kalikamai)

### Empowering Youth • Transforming Communities • Inspiring Change

Modernized full-stack monorepo platform for **Kalikamai Youth Society (कालीकामाई युवा समाज)**, a registered youth-led non-governmental organization (NGO) in **Kalikamai Rural Municipality-02 (Bhedihari), Parsa, Madhesh Province, Nepal**.

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Ready-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

</div>

---

## 🏗️ Architecture

This repository contains the **modernized v2.0 full-stack monorepo** alongside the preserved legacy EJS/SQLite application (kept untouched for safe data migration and rollback reference):

```
Kalikamai Youth Society/
├── frontend/          # React 18 + Vite + Tailwind CSS + Framer Motion + Recharts
├── backend/           # Express.js REST API (/api/v1) + Prisma + PostgreSQL + Cloudinary
│   ├── prisma/        # Normalized PostgreSQL schema, SQL migration, seed, SQLite migrator
│   ├── src/modules/   # Layered modular architecture (routes -> controller -> service -> validator)
│   └── tests/         # Vitest + Supertest API & security tests
├── docs/              # Architecture, Database, API & Deployment documentation
├── render.yaml        # Render deployment blueprint for backend API
└── (legacy files)     # Original server.js, views/, *.html, database.sqlite (preserved)
```

---

## ✨ Key Features

### 🌐 Public Website (`frontend/`)
- **18 Complete Pages**: Home, About Us, Mission & Vision, Our Work, Projects & Initiatives, Community Impact, News & Updates, News Detail, Team Members, Leadership, Vacancies & Careers (with online Job Application modal), Volunteer Registration, Contact Us, Support / Donate (Bank Transfer, eSewa/Khalti, QR & Interactive Donation Console), Developer Profile, Privacy Policy, Terms & Conditions, and Custom 404.
- **Responsive, Accessible & Fast**: Mobile-first Tailwind CSS design system preserving the sky-blue (`#0EA5E9`), amber (`#FCA311`), and navy (`#0F172A`) brand identity with route-level code splitting, SEO metadata, `robots.txt`, and `sitemap.xml`.

### 🔐 Admin Control Suite (`/admin/*`)
- **Analytics Overview**: Real-time KPI cards, Recharts Bar & Pie visualizations, latest submissions, and audit trail.
- **Full Management Modules**: Posts & News (draft/publish/archive), Projects, Team Members (with leadership flag & display order), Vacancies, Job Applications, Volunteers (with CSV export), Contact Inquiries (mark read / status workflow), Media Library (Cloudinary with upload progress & local dev fallback), Admin Users & RBAC Audit Logs, and Account Settings.

### 🛡️ Backend & Security (`backend/`)
- **Layered Architecture**: `Routes → Middleware → Controllers → Services → Prisma → PostgreSQL`.
- **Security Hardening**: `bcryptjs` (cost 12), HTTP-only DB-backed sessions, double-submit CSRF protection, granular RBAC (5 roles, 30+ permissions), Helmet, strict CORS allowlist, tiered rate limiting, Zod validation, `sanitize-html` + `DOMPurify`, CSV formula-injection protection, and structured audit logging.

---

## 🚀 Quick Start (Local Development)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env      # Configure DATABASE_URL, SESSION_SECRET, optional Cloudinary
npm install
npx prisma generate
npx prisma migrate deploy # Apply PostgreSQL schema migration
npm run db:seed           # Seeds roles, permissions, categories, departments (+ optional admin via env)
npm run db:migrate-sqlite:dry  # Preview legacy SQLite migration (read-only)
npm run db:migrate-sqlite      # Migrate existing SQLite records safely
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env      # Configure VITE_API_BASE_URL
npm install
npm run dev
```

### 3. Tests & Production Build
```bash
npm run test:backend      # Vitest + Supertest API & security tests
npm run test:frontend     # Vitest + React Testing Library tests
npm run build             # Vite production bundle -> frontend/dist
```

---

## 📚 Documentation

- [Architecture Overview](docs/architecture.md)
- [Database Schema & SQLite Migration Guide](docs/database.md)
- [REST API Reference (`/api/v1`)](docs/api-documentation.md)
- [Deployment Guide (Vercel + Render/Railway + PostgreSQL + Cloudinary)](docs/deployment.md)

---

## 📬 Organization & Developer Contact

| Field | Details |
|---|---|
| **Organization** | Kalikamai Youth Society (कालीकामाई युवा समाज) |
| **Address** | Kalikamai Rural Municipality-02 (Bhedihari), Parsa, Madhesh Province, Nepal |
| **Phone** | `+977-9763368173` |
| **Email** | [kalikamaiyouthsociety@gmail.com](mailto:kalikamaiyouthsociety@gmail.com) |
| **Facebook** | [Kalikamai Yuva Samaj](https://www.facebook.com/kalikama.i.yuva.samaja) |
| **Developer** | Manish Kumar Sah — Founder of Bikrama Technosoft (`+977 9811807618` / `+91 7250140014`) |

---

## 📄 License

Licensed under the **ISC License**.
