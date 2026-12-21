import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ChooseUser from './components/ChooseUser';
import Login from './components/Login';
import AdminDashboard from './components/admin/AdminDashboard';
import AddStudent from './components/admin/AddStudent';
import Students from './components/admin/Students';
import DashboardHome from './components/admin/DashboardHome';
import Classes from './components/admin/Classes';
import Teachers from './components/admin/Teachers';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import AddTeacher from './components/admin/AddTeacher';
import AddClass from './components/admin/AddClass';
import StudentMarks from './components/StudentMarks';
import ViewExams from './components/ViewExams';
import ViewNotifications from './components/ViewNotifications';
import AddMarks from './components/AddMarks';
import ExaminationCell from './components/admin/ExaminationCell';
import AcademicYears from './components/admin/AcademicYears';
import Subjects from './components/admin/Subjects';
import Assignments from './components/admin/Assignments';
import PromoteStudents from './components/admin/PromoteStudents';
import Fees from './components/admin/Fees';
import ChangePassword from './components/ChangePassword';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import HallTicket from './components/HallTicket';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ChooseUser />} />
          <Route path="/login/:role" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/change-password"
            element={<ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}><ChangePassword /></ProtectedRoute>}
          />

          <Route
            path="/student/dashboard"
            element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>}
          />
          <Route
            path="/student/marks"
            element={<ProtectedRoute allowedRoles={['student']}><StudentMarks /></ProtectedRoute>}
          />
          <Route
            path="/student/exams"
            element={<ProtectedRoute allowedRoles={['student']}><ViewExams /></ProtectedRoute>}
          />
          <Route
            path="/student/hallticket/:examId"
            element={<ProtectedRoute allowedRoles={['student']}><HallTicket /></ProtectedRoute>}
          />
          <Route
            path="/student/notifications"
            element={<ProtectedRoute allowedRoles={['student']}><ViewNotifications /></ProtectedRoute>}
          />

          <Route
            path="/teacher/dashboard"
            element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>}
          />
          <Route
            path="/teacher/exams"
            element={<ProtectedRoute allowedRoles={['teacher']}><ViewExams /></ProtectedRoute>}
          />
          <Route
            path="/teacher/notifications"
            element={<ProtectedRoute allowedRoles={['teacher']}><ViewNotifications /></ProtectedRoute>}
          />
          <Route
            path="/teacher/class/:classId/marks"
            element={<ProtectedRoute allowedRoles={['teacher']}><AddMarks /></ProtectedRoute>}
          />

          <Route
            path="/dashboard"
            element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>}
          >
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
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
