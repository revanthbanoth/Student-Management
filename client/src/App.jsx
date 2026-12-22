import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import ThemeToggle from './components/ThemeToggle';
import ServerWakeBanner from './components/ServerWakeBanner';

// Eager imports for main entry & dashboards so refresh never flashes "Loading page..."
import Home from './pages/Home';
import Login from './components/Login';
import AdminDashboard from './components/admin/AdminDashboard';
import DashboardHome from './components/admin/DashboardHome';
import Students from './components/admin/Students';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';

const ChooseUser = lazy(() => import('./components/ChooseUser'));
const ForgotPassword = lazy(() => import('./components/ForgotPassword'));
const ResetPassword = lazy(() => import('./components/ResetPassword'));
const ChangePassword = lazy(() => import('./components/ChangePassword'));

const AddStudent = lazy(() => import('./components/admin/AddStudent'));
const Teachers = lazy(() => import('./components/admin/Teachers'));
const AddTeacher = lazy(() => import('./components/admin/AddTeacher'));
const Classes = lazy(() => import('./components/admin/Classes'));
const AddClass = lazy(() => import('./components/admin/AddClass'));
const ExaminationCell = lazy(() => import('./components/admin/ExaminationCell'));
const AcademicYears = lazy(() => import('./components/admin/AcademicYears'));
const Subjects = lazy(() => import('./components/admin/Subjects'));
const Assignments = lazy(() => import('./components/admin/Assignments'));
const PromoteStudents = lazy(() => import('./components/admin/PromoteStudents'));
const Fees = lazy(() => import('./components/admin/Fees'));
const SchoolSettings = lazy(() => import('./components/admin/SchoolSettings'));

const StudentMarks = lazy(() => import('./components/StudentMarks'));
const HallTicket = lazy(() => import('./components/HallTicket'));
const AddMarks = lazy(() => import('./components/AddMarks'));
const ViewExams = lazy(() => import('./components/ViewExams'));
const ViewNotifications = lazy(() => import('./components/ViewNotifications'));

const FloatingThemeToggle = () => {
  const { pathname } = useLocation();
  const hasOwnToggle =
    pathname === '/' ||
    pathname === '/portal' ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/dashboard') ||
    pathname === '/teacher/dashboard' ||
    pathname === '/student/dashboard' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password' ||
    pathname === '/change-password';
  if (hasOwnToggle) return null;
  return <ThemeToggle />;
};

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<div className="min-h-screen bg-[var(--color-bg)]" />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/portal" element={<ChooseUser />} />
                <Route path="/login/:role" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route
                  path="/change-password"
                  element={<ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}><ChangePassword /></ProtectedRoute>}
                />

                <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
                <Route path="/student/marks" element={<ProtectedRoute allowedRoles={['student']}><StudentMarks /></ProtectedRoute>} />
                <Route path="/student/exams" element={<ProtectedRoute allowedRoles={['student']}><ViewExams /></ProtectedRoute>} />
                <Route path="/student/hallticket/:examId" element={<ProtectedRoute allowedRoles={['student']}><HallTicket /></ProtectedRoute>} />
                <Route path="/student/notifications" element={<ProtectedRoute allowedRoles={['student']}><ViewNotifications /></ProtectedRoute>} />

                <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
                <Route path="/teacher/exams" element={<ProtectedRoute allowedRoles={['teacher']}><ViewExams /></ProtectedRoute>} />
                <Route path="/teacher/notifications" element={<ProtectedRoute allowedRoles={['teacher']}><ViewNotifications /></ProtectedRoute>} />
                <Route path="/teacher/class/:classId/marks" element={<ProtectedRoute allowedRoles={['teacher']}><AddMarks /></ProtectedRoute>} />

                <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>}>
                  <Route index element={<DashboardHome />} />
                  <Route path="students" element={<Students />} />
                  <Route path="classes" element={<Classes />} />
                  <Route path="add-class" element={<AddClass />} />
                  <Route path="teachers" element={<Teachers />} />
                  <Route path="add-teacher" element={<AddTeacher />} />
                  <Route path="edit-teacher/:id" element={<AddTeacher />} />
                  <Route path="add-student" element={<AddStudent />} />
                  <Route path="edit-student/:id" element={<AddStudent />} />
                  <Route path="examination" element={<ExaminationCell />} />
                  <Route path="academic-years" element={<AcademicYears />} />
                  <Route path="subjects" element={<Subjects />} />
                  <Route path="assignments" element={<Assignments />} />
                  <Route path="promote" element={<PromoteStudents />} />
                  <Route path="fees" element={<Fees />} />
                  <Route path="settings" element={<SchoolSettings />} />
                </Route>
              </Routes>
            </Suspense>
              <ServerWakeBanner />
              <FloatingThemeToggle />
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
