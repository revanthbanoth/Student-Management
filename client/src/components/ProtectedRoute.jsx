import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './ui/LoadingSpinner';

const ProtectedRoute = ({ allowedRoles, children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
                <LoadingSpinner label="Checking session..." />
            </div>
        );
    }

    if (!user) {
        const fallbackRole = allowedRoles?.[0] === 'admin' ? 'student' : (allowedRoles?.[0] || 'student');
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
