import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles, children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center text-gray-300 text-lg">
                Checking session...
            </div>
        );
    }

    if (!user) {
        const fallbackRole = allowedRoles?.[0] || 'student';
        return <Navigate to={`/login/${fallbackRole}`} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        const redirectMap = {
            admin: '/dashboard',
            teacher: '/teacher/dashboard',
            student: '/student/dashboard'
        };
        return <Navigate to={redirectMap[user.role] || '/'} replace />;
    }

    return children;
};

export default ProtectedRoute;
