import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api';

const ResetPassword = () => {
    const [params] = useSearchParams();
    const token = params.get('token') || '';
    const role = params.get('role') || 'student';
    const [newPassword, setNewPassword] = useState('');
    const [msg, setMsg] = useState({ type: '', text: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/reset-password', { token, role, newPassword });
            setMsg({ type: 'success', text: res.data.message });
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Reset failed.' });
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6 text-white">
            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-8 max-w-md w-full space-y-4">
                <h2 className="text-2xl font-bold">Reset Password</h2>
                {msg.text && <div className={`p-3 rounded text-sm ${msg.type === 'success' ? 'bg-green-900/40 text-green-300' : 'bg-red-900/40 text-red-300'}`}>{msg.text}</div>}
                <input type="password" minLength={6} required placeholder="New Password (min 6 chars)" className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-2.5 rounded-lg font-bold">Set New Password</button>
                <Link to={`/login/${role}`} className="block text-center text-xs text-gray-400 hover:text-white">← Back to Login</Link>
            </form>
        </div>
    );
};

export default ResetPassword;
