import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import { Loader } from '../components/ui/Loader';

// Auth pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

// Admin pages
import AdminDashboard from '../pages/admin/Dashboard';
import ManageTeachers from '../pages/admin/ManageTeachers';
import ManageStudents from '../pages/admin/ManageStudents';
import ManageClasses from '../pages/admin/ManageClasses';
import Reports from '../pages/admin/Reports';

// Teacher pages
import TeacherDashboard from '../pages/teacher/Dashboard';
import MarkAttendance from '../pages/teacher/MarkAttendance';
import ClassHistory from '../pages/teacher/ClassHistory';

// Student pages
import StudentDashboard from '../pages/student/Dashboard';
import MyAttendance from '../pages/student/MyAttendance';

/** Redirects authenticated users to their role-based dashboard */
const RoleRedirect = () => {
  const { role, loading } = useAuth();
  if (loading) return <Loader />;

  switch (role) {
    case 'admin':
      return <Navigate to="/admin" replace />;
    case 'teacher':
      return <Navigate to="/teacher" replace />;
    case 'student':
      return <Navigate to="/student" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Role-based redirect */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <RoleRedirect />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/teachers"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['admin']}>
                <ManageTeachers />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/students"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['admin']}>
                <ManageStudents />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/classes"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['admin']}>
                <ManageClasses />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['admin']}>
                <Reports />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Teacher routes */}
        <Route
          path="/teacher"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['teacher']}>
                <TeacherDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/attendance/:classId"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['teacher']}>
                <MarkAttendance />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/history/:classId"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['teacher']}>
                <ClassHistory />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Student routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['student']}>
                <StudentDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/attendance"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['student']}>
                <MyAttendance />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Unauthorized */}
        <Route
          path="/unauthorized"
          element={
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-800">Unauthorized</h1>
                <p className="text-gray-600 mt-2">
                  You don't have permission to access this page.
                </p>
                <a href="/" className="text-indigo-600 hover:underline mt-4 inline-block">
                  Go to Dashboard
                </a>
              </div>
            </div>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
