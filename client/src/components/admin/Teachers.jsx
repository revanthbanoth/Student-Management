import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BsPlusCircle, BsPencilSquare, BsTrash, BsKeyFill } from 'react-icons/bs';
import BackButton from '../BackButton';
import api from '../../api';

const Teachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [resetModal, setResetModal] = useState({ open: false, teacher: null, newPassword: '' });
    const [feedback, setFeedback] = useState('');

    const fetchTeachers = useCallback(async () => {
        try {
            const params = { page, limit: 15 };
            if (search.trim()) params.search = search.trim();
            const res = await api.get('/teacher/teachers', { params });
            setTeachers(res.data.teachers || []);
            setTotalPages(res.data.totalPages || 1);
        } catch (err) {
            console.error(err);
        }
    }, [page, search]);

    useEffect(() => {
        fetchTeachers();
    }, [fetchTeachers]);

    const handleDelete = async (id) => {
        if (!window.confirm('Archive this teacher?')) return;
        try {
            await api.delete(`/teacher/teacher/${id}`);
            setFeedback('Teacher archived.');
            fetchTeachers();
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Error archiving teacher.');
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/teacher/teacher/${resetModal.teacher._id}/reset-password`, {
                newPassword: resetModal.newPassword
            });
            setFeedback(`Password reset for ${resetModal.teacher.username}.`);
            setResetModal({ open: false, teacher: null, newPassword: '' });
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Password reset failed.');
        }
    };

    return (
        <div className="space-y-6 text-gray-100">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                    <BackButton to="/dashboard" />
                    <h1 className="text-3xl font-extrabold text-white">Teachers</h1>
                </div>
                <Link to="/dashboard/add-teacher" className="flex items-center gap-2 bg-green-600 hover:bg-green-500 px-5 py-2 rounded-lg font-bold text-sm">
                    <BsPlusCircle /> Add Teacher
                </Link>
            </div>

            {feedback && <div className="p-3 rounded-lg bg-green-900/40 border border-green-500/40 text-green-200 text-sm">{feedback}</div>}

            <input
                className="w-full max-w-md bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white text-sm"
                placeholder="Search teacher by name, email, subject, contact..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />

            <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-900 text-green-300 uppercase text-xs">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Subject</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Contact</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {teachers.map((t) => (
                            <tr key={t._id} className="hover:bg-gray-700/40">
                                <td className="px-6 py-4 font-bold text-white">{t.username}</td>
                                <td className="px-6 py-4 text-gray-300">{t.subject}</td>
                                <td className="px-6 py-4 text-gray-400">{t.email}</td>
                                <td className="px-6 py-4 text-gray-400">{t.contact}</td>
                                <td className="px-6 py-4 flex gap-3">
                                    <Link to={`/dashboard/edit-teacher/${t._id}`} className="text-blue-400 hover:text-white" title="Edit"><BsPencilSquare size={18} /></Link>
                                    <button onClick={() => setResetModal({ open: true, teacher: t, newPassword: '' })} className="text-amber-400 hover:text-white" title="Reset Password"><BsKeyFill size={18} /></button>
                                    <button onClick={() => handleDelete(t._id)} className="text-red-400 hover:text-white" title="Archive"><BsTrash size={18} /></button>
                                </td>
                            </tr>
                        ))}
                        {teachers.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-500">No teachers found.</td></tr>}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-between items-center text-sm text-gray-400">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                    <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-4 py-1.5 rounded bg-gray-800 border border-gray-700 disabled:opacity-40">Prev</button>
                    <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-4 py-1.5 rounded bg-gray-800 border border-gray-700 disabled:opacity-40">Next</button>
                </div>
            </div>

            {resetModal.open && (
                <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
                    <form onSubmit={handleResetPassword} className="bg-gray-800 border border-gray-600 rounded-2xl p-6 max-w-sm w-full space-y-4">
                        <h3 className="text-lg font-bold text-white">Reset Password: {resetModal.teacher?.username}</h3>
                        <input
                            type="password"
                            minLength={6}
                            required
                            placeholder="New password (min 6 chars)"
                            className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white"
                            value={resetModal.newPassword}
                            onChange={(e) => setResetModal((prev) => ({ ...prev, newPassword: e.target.value }))}
                        />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setResetModal({ open: false, teacher: null, newPassword: '' })} className="px-4 py-2 rounded-lg bg-gray-700 text-sm">Cancel</button>
                            <button type="submit" className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-sm font-bold">Reset</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Teachers;
