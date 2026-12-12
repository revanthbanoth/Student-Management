# Student Management System

A full-stack Web Application built with the MERN Stack (MongoDB, Express, React, Node.js) for managing students, teachers, classes, exams, marks, attendance, and notifications.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas

## Project Structure
```
Student Management/
├── client/      # Frontend (React + Vite)
├── server/      # Backend (Node + Express)
└── render.yaml  # Render Blueprint (Backend Web Service + Frontend Static Site)
```

## Local Setup

### 1. Backend (`/server`)
Create `server/.env` (see `server/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```
Then run:
```bash
cd server
npm install
npm start
```

### 2. Frontend (`/client`)
Create `client/.env` (see `client/.env.example`):
```env
VITE_API_URL=http://localhost:5000
```
Then run:
```bash
cd client
npm install
npm run dev
```

## Deploying Frontend & Backend on Render

### Option 1: Render Blueprint (Recommended)
1. In the [Render Dashboard](https://dashboard.render.com/), click **New +** -> **Blueprint**.
2. Connect the `revanthbanoth/Student-Management` GitHub repository (`render.yaml` will be detected automatically).
3. When prompted for `MONGO_URI` on `student-management-backend`, paste your MongoDB Atlas connection string.
4. Click **Apply** — Render will deploy both the backend Web Service and the frontend Static Site (with `VITE_API_URL` and SPA rewrite rules configured automatically).

### Option 2: Manual Services on Render
1. **Backend (Web Service)**:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variable: `MONGO_URI=<your_mongodb_atlas_uri>`
2. **Frontend (Static Site)**:
   - Root Directory: `client`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Environment Variable: `VITE_API_URL=https://<your-backend-service>.onrender.com`
   - Redirects/Rewrites: Source `/*`, Destination `/index.html`, Action `Rewrite`

> **Note**: In MongoDB Atlas **Network Access**, ensure `0.0.0.0/0` is allowed so Render servers can connect to your cluster. Default admin credentials (`admin` / `admin123`) are seeded automatically on first startup if no admin exists.
