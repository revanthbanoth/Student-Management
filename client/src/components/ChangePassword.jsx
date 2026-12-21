import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const ChangePassword = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [msg, setMsg] = useState({ type: '', text: '' });
    const { user, checkSession } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg({ type: '', text: '' });
        try {
            const res = await api.post('/auth/change-password', { currentPassword, newPassword });
            setMsg({ type: 'success', text: res.data.message });
            await checkSession();
            const home = user?.role === 'admin' ? '/dashboard' : user?.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard';
            setTimeout(() => navigate(home), 800);
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' });
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6 text-white">
            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-8 max-w-md w-full space-y-4">
                <h2 className="text-2xl font-bold">Change Password</h2>
                {user?.mustChangePassword && <p className="text-xs text-amber-300">Please set a new password before continuing.</p>}
                {msg.text && <div className={`p-3 rounded text-sm ${msg.type === 'success' ? 'bg-green-900/40 text-green-300' : 'bg-red-900/40 text-red-300'}`}>{msg.text}</div>}
                <input type="password" required placeholder="Current Password" className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                <input type="password" minLength={6} required placeholder="New Password (min 6 chars)" className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-2.5 rounded-lg font-bold">Update Password</button>
            </form>
        </div>
    );
};

export default ChangePassword;
