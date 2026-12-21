import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const PromoteStudents = () => {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [sourceClassId, setSourceClassId] = useState('');
    const [selectedIds, setSelectedIds] = useState([]);
    const [targetClassId, setTargetClassId] = useState('');
    const [graduate, setGraduate] = useState(false);
    const [feedback, setFeedback] = useState('');

    const loadData = async () => {
        const [sRes, cRes] = await Promise.all([api.get('/student/students'), api.get('/class/classes')]);
        setStudents(Array.isArray(sRes.data) ? sRes.data : sRes.data.students || []);
        setClasses(cRes.data);
    };

    useEffect(() => {
        loadData();
    }, []);

    const sourceClass = classes.find((c) => c._id === sourceClassId);
    const filteredStudents = sourceClass
        ? students.filter((s) => s.grade === sourceClass.name && s.section === sourceClass.section)
        : [];

    const toggleId = (id) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const toggleAll = () => {
        if (selectedIds.length === filteredStudents.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredStudents.map((s) => s._id));
        }
    };

    const handlePromote = async () => {
        if (selectedIds.length === 0) {
            setFeedback('Please select at least one student.');
            return;
        }
        try {
            const payload = graduate
                ? { studentIds: selectedIds, graduate: true }
                : { studentIds: selectedIds, targetClassId };
            const res = await api.post('/student/promote', payload);
            setFeedback(`Successfully updated ${res.data.count} student(s).`);
            setSelectedIds([]);
            loadData();
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Promotion failed.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <BackButton to="/dashboard" />
                <h1 className="text-3xl font-bold text-white">Year-End Promotion</h1>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 flex flex-wrap gap-4 items-end">
                <div>
                    <label className="block text-xs text-gray-400 mb-1">From Class</label>
                    <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={sourceClassId} onChange={(e) => { setSourceClassId(e.target.value); setSelectedIds([]); }}>
                        <option value="">Select Source Class</option>
                        {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
                    </select>
                </div>

                <label className="flex items-center gap-2 text-sm text-gray-200 pb-2">
                    <input type="checkbox" checked={graduate} onChange={(e) => setGraduate(e.target.checked)} />
                    Mark as Graduated
                </label>

                {!graduate && (
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Promote To Class</label>
                        <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={targetClassId} onChange={(e) => setTargetClassId(e.target.value)}>
                            <option value="">Select Target Class</option>
                            {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
                        </select>
                    </div>
                )}

                <button onClick={handlePromote} className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2 rounded-lg">
                    Apply Promotion
                </button>
                {feedback && <p className="w-full text-sm text-blue-300">{feedback}</p>}
            </div>

            {sourceClass && (
                <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden">
                    <table className="min-w-full text-left text-sm">
                        <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                            <tr>
                                <th className="p-4"><input type="checkbox" checked={filteredStudents.length > 0 && selectedIds.length === filteredStudents.length} onChange={toggleAll} /></th>
                                <th className="p-4">Roll</th>
                                <th className="p-4">Name</th>
                                <th className="p-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {filteredStudents.map((s) => (
                                <tr key={s._id}>
                                    <td className="p-4"><input type="checkbox" checked={selectedIds.includes(s._id)} onChange={() => toggleId(s._id)} /></td>
                                    <td className="p-4 font-mono text-gray-300">{s.roll}</td>
                                    <td className="p-4 font-bold text-white">{s.username}</td>
                                    <td className="p-4 text-gray-400">{s.status || 'Active'}</td>
                                </tr>
                            ))}
                            {filteredStudents.length === 0 && (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-500">No students in this class.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default PromoteStudents;
