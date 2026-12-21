# Architecture & Interview Guide

## High-Level Architecture
- **Frontend (`client/`)**: React 19 SPA built with Vite, lazy-loaded per route (`React.lazy` + `Suspense`), styled with Tailwind CSS + light/dark CSS theme support. Uses a centralized Axios instance (`client/src/api.js`) that attaches cookies, CSRF headers, silently refreshes expired access tokens, and displays a cold-start wake-up banner when Render free-tier takes >4s to respond.
- **Backend (`server/`)**: Layered Express 4 REST API:
  - `routes/` — thin route mapping + auth/role/validation middleware
  - `validators/` — Zod schemas ensuring strict input contracts
  - `controllers/` — HTTP status codes & request/response orchestration
  - `services/` — reusable domain logic (access checks, UTC date normalization, mark upsert, audit logging)
  - `models/` — Mongoose schemas with compound unique indexes and soft deletes
- **Database**: MongoDB Atlas with 14 collections (`Admin`, `Teacher`, `Student`, `Class`, `Subject`, `AcademicYear`, `TeacherAssignment`, `Attendance`, `Mark`, `Exam`, `Notification`, `Homework`, `Timetable`, `LeaveRequest`, `FeeStructure`, `FeePayment`, `SchoolSettings`, `AuditLog`).

## Security Design (Great Interview Talking Points)
1. **Password Storage**: `bcryptjs` (cost 12) + `select: false` on every account schema so password hashes never leak in JSON responses.
2. **Authentication**: Dual JWT tokens stored in **HTTP-only cookies** (`accessToken` 15 min, `refreshToken` 7 days) so JavaScript/XSS cannot steal tokens. Cross-origin Render deployment uses `SameSite=None; Secure`.
3. **CSRF Protection**: Double-submit cookie pattern (`csrfToken` readable cookie + `X-CSRF-Token` header verified with `crypto.timingSafeEqual` on all state-changing routes).
4. **RBAC + Ownership Checks**: Every API route enforces role middleware AND resource ownership (students can only read their own records/receipts/hall tickets; teachers can only manage their assigned classes).
5. **Hardening**: `helmet`, strict origin-checked CORS with `credentials: true`, login rate limiter (10 attempts / 15 min), Zod validation, central error handler, soft delete, and `AuditLog`.
6. **File Uploads**: `multer` memory storage (never touches ephemeral disk) with strict MIME allowlist (JPEG/PNG/WebP/PDF), 5 MB limit, stored as authenticated assets in **Cloudinary**, accessed only via an auth-checked redirect to signed URLs.

## Data Integrity
- Compound unique indexes prevent duplicate classes `(name, section)`, duplicate daily attendance `(student_id, date)` (UTC midnight normalized), duplicate marks `(student_id, subject, exam_type)`, duplicate subject codes, and duplicate timetable slots.
- `Attendance.history[]` records every edit with previous status, new status, actor, and timestamp.
- Soft delete (`isDeleted`, `deletedAt`) preserves historical records safely.

## Testing & Deployment
- **Tests**: Node 22 built-in `node:test` + `supertest` against an isolated `student_management_test` DB (refuses to touch dev/prod).
- **CI**: GitHub Actions (`.github/workflows/ci.yml`) runs client lint, production build, and server tests (with a `mongo:7` container) on every push/PR.
- **Deployment**: Render Blueprint (`render.yaml`) hosts backend (Web Service) and frontend (Static Site with SPA rewrite `/* -> /index.html`).
