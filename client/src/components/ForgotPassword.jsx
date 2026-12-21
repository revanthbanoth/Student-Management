import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const ForgotPassword = () => {
    const [identifier, setIdentifier] = useState('');
    const [role, setRole] = useState('student');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/forgot-password', { identifier, role });
            setMessage(res.data.message);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Unable to process request.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6 text-white">
            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-8 max-w-md w-full space-y-4">
                <h2 className="text-2xl font-bold">Forgot Password</h2>
                <p className="text-xs text-gray-400">Enter your username, roll number, or email to receive a reset link.</p>
                {message && <div className="p-3 rounded bg-blue-900/40 text-blue-200 text-sm">{message}</div>}
                <select className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                </select>
                <input required placeholder="Username / Roll No / Email" className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-2.5 rounded-lg font-bold">Send Reset Link</button>
                <Link to="/" className="block text-center text-xs text-gray-400 hover:text-white">← Back to Home</Link>
            </form>
        </div>
    );
};

export default ForgotPassword;
