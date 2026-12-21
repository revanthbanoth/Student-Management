# Campus Nexus — Student Management System

A full-stack MERN school management platform with role-based access control (**Admin**, **Teacher**, **Student**), HTTP-only JWT cookie authentication, CSRF protection, Cloudinary file uploads, attendance history, marks & printable report cards, configurable hall tickets, leave requests, manual fee receipts, analytics charts, automated API tests, and GitHub Actions CI.

## Tech Stack
- **Frontend (`client/`)**: React 19, Vite 7, React Router 7, Axios, Recharts, Tailwind CSS 4, `react-to-print`, `react-icons`
- **Backend (`server/`)**: Node.js 22, Express 4, Mongoose 7, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `express-rate-limit`, `zod`, `multer`, `cloudinary`, `xlsx`, `pdfkit`, `nodemailer`
- **Database**: MongoDB Atlas
- **Testing & CI**: `node:test` + `supertest`, ESLint, GitHub Actions (`.github/workflows/ci.yml`)
- **Hosting**: Render (`render.yaml` — Node Web Service + Static Site)

## Project Structure
```text
Student Management/
├── .github/workflows/ci.yml   # Automated client lint/build + server API tests
├── client/                    # React + Vite frontend
│   ├── src/components/        # Pages & reusable UI kit (components/ui/)
│   ├── src/context/           # AuthContext, ThemeContext, ToastContext
│   └── src/api.js             # Axios client with cookies, CSRF, auto-refresh & wake banner
├── server/                    # Express + Mongoose backend
│   ├── controllers/           # Thin HTTP request handlers
│   ├── middleware/            # auth, csrf, validate, upload, errorHandler
│   ├── models/                # 14 Mongoose schemas with indexes & soft delete
│   ├── routes/                # Role-protected route definitions
│   ├── scripts/               # createAdmin, migratePasswords, migrateStructure, seedDemo
│   ├── services/              # Reusable business logic
│   ├── tests/api.test.js      # Automated API & role-flow test suite
│   ├── utils/                 # tokens, cloudinary, email
│   └── validators/            # Zod schemas
├── docs/                      # User guide, architecture, production checklist
└── render.yaml                # Render Blueprint for frontend + backend
```

## Roles & Permissions
| Feature | Admin | Teacher | Student |
| --- | :---: | :---: | :---: |
| Manage students, teachers, classes, subjects, years, assignments | Yes | - | - |
| CSV/Excel import & Excel/PDF export | Yes | - | - |
| Year-end promotion & password resets | Yes | - | - |
| School settings & fee structures/payments | Yes | - | - |
| Audit log & dashboard analytics | Yes | - | - |
| Attendance (6 periods, bulk, history) & bulk marks | Yes | Assigned classes | View own |
| Class performance & low-attendance list | Yes | Assigned classes | - |
| Homework & class notices | Yes | Assigned classes | View own |
| Leave requests | Review | Review class | Submit & view own |
| Exams & hall tickets | Manage/Release/Block | View | View & print own |
| Fee dues & PDF receipts | Yes | - | View & download own |

## Local Setup

### 1. Backend
```bash
cd server
npm install
cp .env.example .env   # Fill in MONGO_URI (use student_management_dev), JWT secrets, etc.
node scripts/createAdmin.js   # Requires ADMIN_USERNAME and ADMIN_PASSWORD in .env
npm start
```

### 2. Frontend
```bash
cd client
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000
npm run dev
```

### 3. Optional Demo Data (dev/test DB only)
```bash
cd server
node scripts/seedDemo.js
```
Creates `demo_admin`, `demo_teacher`, and `demo_student` (roll: `DEMO-101`), password `Demo@123`. This script **refuses** to run in production.

## Environment Variables

### Server (`server/.env`)
| Variable | Required | Description |
| --- | :---: | --- |
| `PORT` | No | Server port (`5000` locally; Render sets automatically) |
| `NODE_ENV` | Yes | `development` locally, `production` on Render |
| `MONGO_URI` | Yes | MongoDB Atlas SRV connection string |
| `CLIENT_URL` | Yes | Allowed frontend origin(s), comma-separated |
| `JWT_ACCESS_SECRET` | Yes | Long random string for access tokens |
| `JWT_REFRESH_SECRET` | Yes | Different long random string for refresh tokens |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Script only | Used by `server/scripts/createAdmin.js` |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Uploads | Required for image/PDF attachments |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `EMAIL_FROM` | Optional | Required for Forgot Password emails |

### Client (`client/.env`)
| Variable | Required | Description |
| --- | :---: | --- |
| `VITE_API_URL` | Yes | Full backend URL (no trailing slash), e.g. `https://student-management-backend.onrender.com` |

## Testing & CI
```bash
# Backend API tests (uses isolated student_management_test DB)
cd server && npm test

# Frontend lint & production build
cd client && npm run lint && npm run build
```

## Key API Endpoints
- **Health**: `GET /`, `GET /health`
- **Auth**: `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- **Admin**: `GET /dashboard/stats`, `GET /audit`, `GET/PUT /settings`, `/academic-year`, `/subject`, `/assignment`
- **Students**: `GET/POST/PUT/DELETE /student/*`, `PUT /student/student/:id/reset-password`, `POST /student/promote`, `POST /student/import/preview`, `POST /student/import/commit`, `GET /student/export/excel`, `GET /student/export/pdf`
- **Teachers & Classes**: `/teacher/*`, `/class/*`
- **Academics**: `POST /academic/attendance`, `POST /academic/attendance/bulk`, `GET /academic/attendance/:studentId/summary`, `POST /academic/mark`, `POST /academic/marks/bulk`, `GET /academic/marks/:studentId`, `GET /academic/class/:classId/analytics`
- **Exams & Hall Tickets**: `/exam/create`, `/exam/all`, `/exam/release/:id`, `/exam/block/:id`, `GET /exam/hallticket/:examId/student/:studentId`
- **Homework, Timetable, Leave, Fees, Notifications**: `/homework/*`, `/timetable/*`, `/leave/*`, `/fee/*`, `/notification/*`

## Documentation
- [Production Checklist](docs/PRODUCTION_CHECKLIST.md)
- [User Guide (Admin, Teacher, Student)](docs/USER_GUIDE.md)
- [Architecture & Interview Guide](docs/ARCHITECTURE.md)

## Screenshots
*(Add your live screenshots here: Admin Dashboard, Teacher Attendance & Analytics, Student Portal & Report Card, Printable Hall Ticket.)*
