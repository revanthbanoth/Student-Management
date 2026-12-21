import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const Subjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [form, setForm] = useState({ name: '', code: '', description: '' });
    const [feedback, setFeedback] = useState('');

    const loadSubjects = () => {
        api.get('/subject')
            .then((res) => setSubjects(res.data))
            .catch((err) => console.error(err));
    };

    useEffect(() => {
        loadSubjects();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback('');
        try {
            await api.post('/subject', form);
            setForm({ name: '', code: '', description: '' });
            setFeedback('Subject created.');
            loadSubjects();
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Failed to create subject.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Archive this subject?')) return;
        await api.delete(`/subject/${id}`);
        loadSubjects();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <BackButton to="/dashboard" />
                <h1 className="text-3xl font-bold text-white">Subjects</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Subject Name</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="Mathematics" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Code</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white uppercase" placeholder="MATH101" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Description</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="Optional" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-5 py-2 rounded-lg">Add Subject</button>
                {feedback && <p className="md:col-span-4 text-sm text-purple-300">{feedback}</p>}
            </form>

            <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                        <tr>
                            <th className="p-4">Code</th>
                            <th className="p-4">Name</th>
                            <th className="p-4">Description</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {subjects.map((s) => (
                            <tr key={s._id}>
                                <td className="p-4 font-mono text-purple-300">{s.code}</td>
                                <td className="p-4 font-bold text-white">{s.name}</td>
                                <td className="p-4 text-gray-400">{s.description || '-'}</td>
                                <td className="p-4">
                                    <button onClick={() => handleDelete(s._id)} className="text-red-400 hover:text-red-300 font-medium">Archive</button>
                                </td>
                            </tr>
                        ))}
                        {subjects.length === 0 && (
                            <tr><td colSpan="4" className="p-8 text-center text-gray-500">No subjects added yet.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Subjects;
