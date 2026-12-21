import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import BackButton from './BackButton';

const SUBJECTS = [
    'Telugu', 'Hindi', 'English', 'Mathematics', 'Physics',
    'Chemistry', 'Biology', 'Social Studies', 'Computer Science', 'Environmental Science'
];

const AddMarks = () => {
    const { classId } = useParams();
    const [students, setStudents] = useState([]);
    const [className, setClassName] = useState('');
    const [marksData, setMarksData] = useState({});
    const [selectedSubject, setSelectedSubject] = useState('Mathematics');
    const [examType, setExamType] = useState('Unit Test');
    const [maxScore, setMaxScore] = useState(100);
    const [feedback, setFeedback] = useState({ type: '', text: '' });
    const [savingAll, setSavingAll] = useState(false);

    useEffect(() => {
        const fetchClassAndStudents = async () => {
            try {
                const classRes = await api.get(`/class/class/${classId}`);
                const cls = classRes.data;
                if (cls && cls.name) {
                    setClassName(`${cls.name} (${cls.section})`);
                    const studentsRes = await api.get(
                        `/student/students/grade/${encodeURIComponent(cls.name)}/section/${encodeURIComponent(cls.section)}`
                    );
                    setStudents(studentsRes.data);
                }
            } catch (err) {
                setFeedback({ type: 'error', text: err.response?.data?.message || 'Error loading class data.' });
            }
        };
        if (classId) fetchClassAndStudents();
    }, [classId]);

    const handleInputChange = (studentId, value) => {
        setMarksData((prev) => ({ ...prev, [studentId]: value }));
    };

    const handleSaveMark = async (studentId) => {
        const raw = marksData[studentId];
        if (raw === undefined || raw === '') {
            setFeedback({ type: 'error', text: 'Please enter a score first.' });
            return;
        }
        try {
            const score = Number(raw);
            await api.post('/academic/mark', {
                student_id: studentId,
                subject: selectedSubject,
                score,
                max_score: Number(maxScore) || 100,
                exam_type: examType
            });
            await api.post('/notification/send', {
                recipient_role: 'student',
                recipient_id: studentId,
                message: `New marks posted for ${selectedSubject} (${examType}): ${score}/${maxScore}`,
                type: 'result'
            }).catch(() => {});
            setFeedback({ type: 'success', text: 'Mark saved successfully.' });
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving mark.' });
        }
    };

    const handleSaveAll = async () => {
        const entries = Object.entries(marksData)
            .filter(([, value]) => value !== '' && value !== undefined)
            .map(([student_id, value]) => ({ student_id, score: Number(value) }));

        if (entries.length === 0) {
            setFeedback({ type: 'error', text: 'Enter at least one student score before saving all.' });
            return;
        }

        setSavingAll(true);
        setFeedback({ type: '', text: '' });
        try {
            const res = await api.post('/academic/marks/bulk', {
                class_id: classId,
                subject: selectedSubject,
                exam_type: examType,
                max_score: Number(maxScore) || 100,
                entries
            });
            setFeedback({ type: 'success', text: `Saved ${res.data.count} student mark(s) and notified students.` });
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to save all marks.' });
        } finally {
            setSavingAll(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 p-6 md:p-8 text-gray-100">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-blue-400">Add Marks - {className}</h1>
                    <BackButton to="/teacher/dashboard" label="Back to Dashboard" />
                </div>

                {feedback.text && (
                    <div className={`p-3 rounded-lg text-sm ${feedback.type === 'success' ? 'bg-green-900/40 text-green-300 border border-green-600/40' : 'bg-red-900/40 text-red-300 border border-red-600/40'}`}>
                        {feedback.text}
                    </div>
                )}

                <div className="bg-gray-800 p-6 rounded-xl shadow-xl border border-gray-700 flex flex-wrap items-end gap-4">
                    <div>
                        <label className="block text-gray-400 text-xs mb-1">Subject</label>
                        <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5">
                            {SUBJECTS.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-400 text-xs mb-1">Exam Type</label>
                        <select value={examType} onChange={(e) => setExamType(e.target.value)} className="bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5">
                            <option value="Unit Test">Unit Test</option>
                            <option value="Mid Term">Mid Term</option>
                            <option value="Final">Final</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-400 text-xs mb-1">Max Score</label>
                        <input type="number" min="1" max="1000" value={maxScore} onChange={(e) => setMaxScore(e.target.value)} className="bg-gray-700 border border-gray-600 text-white rounded-lg p-2.5 w-28" />
                    </div>
                    <button
                        onClick={handleSaveAll}
                        disabled={savingAll}
                        className="ml-auto bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-lg shadow-lg transition"
                    >
                        {savingAll ? 'Saving...' : 'Save All Marks'}
                    </button>
                </div>

                <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-x-auto">
                    <table className="min-w-full text-left">
                        <thead className="bg-gray-900 text-gray-400 uppercase text-xs font-semibold">
                            <tr>
                                <th className="p-4">Roll</th>
                                <th className="p-4">Name</th>
                                <th className="p-4">Score (out of {maxScore})</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {students.map((student) => (
                                <tr key={student._id} className="hover:bg-gray-700/50 transition">
                                    <td className="p-4 text-gray-300 font-mono">{student.roll}</td>
                                    <td className="p-4 font-medium text-white">{student.username}</td>
                                    <td className="p-4">
                                        <input
                                            type="number"
                                            min="0"
                                            max={maxScore}
                                            placeholder="Score"
                                            value={marksData[student._id] ?? ''}
                                            onChange={(e) => handleInputChange(student._id, e.target.value)}
                                            className="bg-gray-700 border border-gray-600 text-white rounded-lg p-2 w-32"
                                        />
                                    </td>
                                    <td className="p-4">
                                        <button onClick={() => handleSaveMark(student._id)} className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-bold">
                                            Save
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {students.length === 0 && <p className="text-center p-8 text-gray-500 italic">No students found in this section.</p>}
                </div>
            </div>
        </div>
    );
};

export default AddMarks;
