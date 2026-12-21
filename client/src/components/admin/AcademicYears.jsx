import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const AcademicYears = () => {
    const [years, setYears] = useState([]);
    const [form, setForm] = useState({ name: '', startDate: '', endDate: '', isCurrent: true });
    const [feedback, setFeedback] = useState('');

    const loadYears = () => {
        api.get('/academic-year')
            .then((res) => setYears(res.data))
            .catch((err) => console.error(err));
    };

    useEffect(() => {
        loadYears();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFeedback('');
        try {
            await api.post('/academic-year', form);
            setForm({ name: '', startDate: '', endDate: '', isCurrent: false });
            setFeedback('Academic year created.');
            loadYears();
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Failed to create academic year.');
        }
    };

    const handleSetCurrent = async (id) => {
        await api.put(`/academic-year/${id}/current`);
        loadYears();
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Archive this academic year?')) return;
        await api.delete(`/academic-year/${id}`);
        loadYears();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <BackButton to="/dashboard" />
                <h1 className="text-3xl font-bold text-white">Academic Years</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Name</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="2026-2027" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Start Date</label>
                    <input type="date" className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">End Date</label>
                    <input type="date" className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
                </div>
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm text-gray-300">
                        <input type="checkbox" checked={form.isCurrent} onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })} />
                        Current
                    </label>
                    <button type="submit" className="ml-auto bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-2 rounded-lg">Add</button>
                </div>
                {feedback && <p className="md:col-span-4 text-sm text-blue-300">{feedback}</p>}
            </form>

            <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Dates</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {years.map((y) => (
                            <tr key={y._id}>
                                <td className="p-4 font-bold text-white">{y.name}</td>
                                <td className="p-4 text-gray-300">{new Date(y.startDate).toLocaleDateString()} – {new Date(y.endDate).toLocaleDateString()}</td>
                                <td className="p-4">
                                    {y.isCurrent ? (
                                        <span className="px-2.5 py-1 rounded-full text-xs bg-green-900/40 text-green-300 border border-green-600/40">Current</span>
                                    ) : (
                                        <span className="text-gray-500">Inactive</span>
                                    )}
                                </td>
                                <td className="p-4 flex gap-3">
                                    {!y.isCurrent && (
                                        <button onClick={() => handleSetCurrent(y._id)} className="text-blue-400 hover:text-blue-300 font-medium">Set Current</button>
                                    )}
                                    <button onClick={() => handleDelete(y._id)} className="text-red-400 hover:text-red-300 font-medium">Archive</button>
                                </td>
                            </tr>
                        ))}
                        {years.length === 0 && (
                            <tr><td colSpan="4" className="p-8 text-center text-gray-500">No academic years yet.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AcademicYears;
