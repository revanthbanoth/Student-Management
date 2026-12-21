# End-to-End Browser Tests (Optional Playwright)

The automated CI suite in `server/tests/api.test.js` runs full **Admin → Teacher → Student** journeys via HTTP API against an isolated `student_management_test` database.

To add visual browser E2E tests later with Playwright:
```bash
cd client
npm install -D @playwright/test
npx playwright install chromium
```
Run your dev server with demo data (`node server/scripts/seedDemo.js` on `student_management_dev`) and add one spec per role:
- Admin: login as `demo_admin`, verify `/dashboard` stats and charts load.
- Teacher: login as `demo_teacher`, select `10-A`, mark attendance, verify history.
- Student: login as `DEMO-101`, verify attendance summary, marks, and fees tab load.
