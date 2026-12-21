# Production Deployment Checklist (Render + MongoDB Atlas)

## 1. Back Up MongoDB Atlas First
Before running any migration on production:
1. Open **MongoDB Atlas → Database → Snapshots / Backup** (or export collections with `mongodump` / Atlas Compass).
2. Confirm you have a copy of `student_management`.

## 2. Configure Render Environment Variables

### Backend Web Service (`student-management-backend`)
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: leave **blank** (TCP port scan is fastest on Free tier; `GET /health` is still available for manual monitoring).
- **Environment Variables**:
  - `NODE_ENV=production`
  - `MONGO_URI=<your production Atlas URI ending in /student_management>`
  - `CLIENT_URL=https://<your-frontend>.onrender.com` (no trailing slash)
  - `JWT_ACCESS_SECRET=<long random hex>`
  - `JWT_REFRESH_SECRET=<different long random hex>`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  - Optional: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`

### Frontend Static Site (`student-management-frontend`)
- **Root Directory**: `client`
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`
- **Environment Variable**: `VITE_API_URL=https://<your-backend>.onrender.com` (full URL with `https://`, no trailing slash)
- **Redirects/Rewrites**: `/*` → `/index.html` (`Rewrite`)

## 3. One-Time Production Migrations (Run Locally Against Backup-Protected Prod URI)
```bash
cd server
# 1. Hash any plain-text passwords (preview first!)
node scripts/migratePasswords.js --dry-run
node scripts/migratePasswords.js

# 2. Backfill class_id, normalize attendance dates, sync unique indexes
node scripts/migrateStructure.js --dry-run
node scripts/migrateStructure.js

# 3. Create or update your real Admin account (never use admin123!)
ADMIN_USERNAME=your_admin ADMIN_PASSWORD="StrongPassword!123" node scripts/createAdmin.js
```

## 4. Verify Live Site
1. Open `https://<your-backend>.onrender.com/health` → confirm `{"status":"ok","dbConnected":true}`.
2. Open `https://<your-frontend>.onrender.com` and log in as **Admin**, **Teacher**, and **Student**.
3. Check **DevTools → Application → Cookies**: `accessToken` and `refreshToken` should have `HttpOnly`, `Secure`, and `SameSite=None`.
4. Check **Render → Logs** for any unexpected `[Error]` messages.
5. Remember to rotate any passwords/API secrets that were ever shared in chat.
