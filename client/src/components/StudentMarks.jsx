import React, { useEffect, useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { BsPrinterFill } from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import BackButton from './BackButton';

const getLetterGrade = (pct) => {
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
};

const StudentMarks = () => {
    const [marks, setMarks] = useState([]);
    const [student, setStudent] = useState(null);
    const [settings, setSettings] = useState(null);
    const { user } = useAuth();
    const reportRef = useRef();

    useEffect(() => {
        const studentId = user?.id;
        if (!studentId) return;
        api.get(`/academic/marks/${studentId}`).then((res) => setMarks(res.data)).catch(() => {});
        api.get(`/student/student/${studentId}`).then((res) => setStudent(res.data)).catch(() => {});
        api.get('/settings').then((res) => setSettings(res.data)).catch(() => {});
    }, [user?.id]);

    const handlePrint = useReactToPrint({
        contentRef: reportRef,
        documentTitle: `ReportCard_${student?.roll || 'Student'}`
    });

    const totalScore = marks.reduce((sum, m) => sum + Number(m.score || 0), 0);
    const totalMax = marks.reduce((sum, m) => sum + Number(m.max_score || 100), 0);
    const overallPct = totalMax > 0 ? Number(((totalScore / totalMax) * 100).toFixed(1)) : 0;

    return (
        <div className="min-h-screen bg-gray-900 p-6 md:p-8 text-gray-100">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex flex-wrap justify-between items-center gap-4 print:hidden">
                    <h1 className="text-3xl font-bold text-blue-400">My Academic Results</h1>
                    <div className="flex gap-3">
                        {marks.length > 0 && (
                            <button onClick={handlePrint} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-5 py-2 rounded-lg font-bold text-sm">
                                <BsPrinterFill /> Print Report Card
                            </button>
                        )}
                        <BackButton to="/student/dashboard" label="Back" />
                    </div>
                </div>

                <div ref={reportRef} className="bg-gray-800 print:bg-white print:text-black p-8 rounded-2xl shadow-xl border border-gray-700 print:border-black space-y-6">
                    <div className="text-center border-b border-gray-700 print:border-black pb-4">
                        <h2 className="text-2xl font-bold">{settings?.schoolName || 'Campus Nexus High School'}</h2>
                        <p className="text-sm text-gray-400 print:text-gray-700">{settings?.address || ''}</p>
                        <p className="text-lg font-semibold mt-2 uppercase tracking-wider">Student Report Card</p>
                    </div>

                    {student && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                            <div><span className="text-gray-400 print:text-gray-600">Name:</span> <b>{student.username}</b></div>
                            <div><span className="text-gray-400 print:text-gray-600">Roll No:</span> <b>{student.roll}</b></div>
                            <div><span className="text-gray-400 print:text-gray-600">Class:</span> <b>{student.grade} - {student.section || '-'}</b></div>
                        </div>
                    )}

                    {marks.length > 0 ? (
                        <>
                            <div className="overflow-x-auto rounded-lg border border-gray-700 print:border-black">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="bg-gray-900 print:bg-gray-200 text-blue-300 print:text-black uppercase text-xs">
                                        <tr>
                                            <th className="py-3 px-4">Subject</th>
                                            <th className="py-3 px-4">Exam Type</th>
                                            <th className="py-3 px-4">Score</th>
                                            <th className="py-3 px-4">%</th>
                                            <th className="py-3 px-4">Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700 print:divide-gray-400">
                                        {marks.map((mark) => {
                                            const pct = mark.max_score > 0 ? Number(((mark.score / mark.max_score) * 100).toFixed(1)) : 0;
                                            return (
                                                <tr key={mark._id}>
                                                    <td className="py-3 px-4 font-medium">{mark.subject}</td>
                                                    <td className="py-3 px-4">{mark.exam_type}</td>
                                                    <td className="py-3 px-4 font-bold">{mark.score} / {mark.max_score}</td>
                                                    <td className="py-3 px-4">{pct}%</td>
                                                    <td className="py-3 px-4 font-bold">{getLetterGrade(pct)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end gap-8 text-sm font-bold pt-2 border-t border-gray-700 print:border-black">
                                <span>Total: {totalScore} / {totalMax}</span>
                                <span>Overall: {overallPct}%</span>
                                <span>Grade: {getLetterGrade(overallPct)}</span>
                            </div>
                        </>
                    ) : (
                        <p className="text-center p-10 text-gray-500 italic">No marks recorded yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentMarks;
