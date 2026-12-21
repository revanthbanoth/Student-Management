import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const Assignments = () => {
    const [assignments, setAssignments] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [years, setYears] = useState([]);
    const [form, setForm] = useState({ teacher_id: '', class_id: '', subject_id: '', academicYear_id: '' });
    const [feedback, setFeedback] = useState('');

    const loadAll = async () => {
        try {
            const [a, t, c, s, y] = await Promise.all([
                api.get('/assignment'),
                api.get('/teacher/teachers'),
                api.get('/class/classes'),
                api.get('/subject'),
                api.get('/academic-year')
            ]);
            setAssignments(a.data);
            setTeachers(Array.isArray(t.data) ? t.data : t.data.teachers || []);
            setClasses(c.data);
            setSubjects(s.data);
            setYears(y.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback('');
        try {
            await api.post('/assignment', form);
            setFeedback('Teacher assigned to subject and class.');
            setForm({ teacher_id: '', class_id: '', subject_id: '', academicYear_id: '' });
            loadAll();
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Failed to create assignment.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Remove this assignment?')) return;
        await api.delete(`/assignment/${id}`);
        loadAll();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <BackButton to="/dashboard" />
                <h1 className="text-3xl font-bold text-white">Teacher Assignments</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })} required>
                    <option value="">Select Teacher</option>
                    {teachers.map((t) => <option key={t._id} value={t._id}>{t.username}</option>)}
                </select>
                <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} required>
                    <option value="">Select Class</option>
                    {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
                </select>
                <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value })} required>
                    <option value="">Select Subject</option>
                    {subjects.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
                </select>
                <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.academicYear_id} onChange={(e) => setForm({ ...form, academicYear_id: e.target.value })} required>
                    <option value="">Academic Year</option>
                    {years.map((y) => <option key={y._id} value={y._id}>{y.name}{y.isCurrent ? ' (Current)' : ''}</option>)}
                </select>
                <button type="submit" className="bg-green-600 hover:bg-green-500 text-white font-bold px-5 py-2 rounded-lg">Assign</button>
                {feedback && <p className="md:col-span-5 text-sm text-green-300">{feedback}</p>}
            </form>

            <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                        <tr>
                            <th className="p-4">Teacher</th>
                            <th className="p-4">Class</th>
                            <th className="p-4">Subject</th>
                            <th className="p-4">Academic Year</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {assignments.map((a) => (
                            <tr key={a._id}>
                                <td className="p-4 font-bold text-white">{a.teacher_id?.username || '-'}</td>
                                <td className="p-4 text-gray-300">{a.class_id ? `${a.class_id.name} - ${a.class_id.section}` : '-'}</td>
                                <td className="p-4 text-blue-300">{a.subject_id ? `${a.subject_id.name} (${a.subject_id.code})` : '-'}</td>
                                <td className="p-4 text-gray-400">{a.academicYear_id?.name || '-'}</td>
                                <td className="p-4">
                                    <button onClick={() => handleDelete(a._id)} className="text-red-400 hover:text-red-300 font-medium">Remove</button>
                                </td>
                            </tr>
                        ))}
                        {assignments.length === 0 && (
                            <tr><td colSpan="5" className="p-8 text-center text-gray-500">No assignments yet.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Assignments;
