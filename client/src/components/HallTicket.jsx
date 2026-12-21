import React, { useEffect, useState, useRef } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { BsPrinterFill, BsArrowLeft, BsDownload } from 'react-icons/bs';
import { useReactToPrint } from 'react-to-print';
import logo from '../assets/logo.png'; // Assuming logo exists

const HallTicket = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [exam, setExam] = useState(null);
    const [student, setStudent] = useState(null);
    const [settings, setSettings] = useState(null);
    const [subjects, setSubjects] = useState([]);
    const [error, setError] = useState('');
    const componentRef = useRef();

    useEffect(() => {
        const studentId = user?.id;

        if (!studentId) {
            setError('Please log in as a student to view your hall ticket.');
            return;
        }

        // Fetch Exam Details with server-side release & block check
        api.get(`/exam/hallticket/${examId}/student/${studentId}`)
            .then(res => setExam(res.data.exam))
            .catch(err => {
                setError(err.response?.data?.message || 'Unable to load hall ticket.');
            });

        // Fetch Student Details, school settings, and subject codes
        api.get(`/student/student/${studentId}`).then(res => setStudent(res.data)).catch(err => console.error(err));
        api.get('/settings').then(res => setSettings(res.data)).catch(() => {});
        api.get('/subject').then(res => setSubjects(res.data)).catch(() => {});
    }, [examId, user?.id]);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: `HallTicket_${student?.roll || 'Student'}`,
    });

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white p-6 text-center">
                <div className="bg-red-900/40 border border-red-500/40 rounded-2xl p-8 max-w-md">
                    <h2 className="text-2xl font-bold text-red-300 mb-3">Hall Ticket Unavailable</h2>
                    <p className="text-gray-200 mb-6">{error}</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-6 py-2 rounded-lg font-bold transition"
                    >
                        <BsArrowLeft /> Go Back
                    </button>
                </div>
            </div>
        );
    }

    if (!exam || !student) {
        return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Loading Hall Ticket...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-900 p-8 font-sans">
            <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center text-white print:hidden">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white transition">
                    <BsArrowLeft /> Back
                </button>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg font-bold shadow-lg transition"
                >
                    <BsPrinterFill /> Print Hall Ticket
                </button>
            </div>

            {/* Hall Ticket Card - Printable Area */}
            <div className="flex justify-center">
                <div
                    ref={componentRef}
                    className="bg-white text-black w-[210mm] min-h-[297mm] p-10 shadow-2xl relative overflow-hidden print:w-full print:shadow-none"
                    style={{ fontFamily: 'Times New Roman, serif' }} // Formal font
                >
                    {/* Watermark */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
                        <img src={logo} alt="Watermark" className="w-96 grayscale" />
                    </div>

                    {/* Header */}
                    <div className="border-b-4 border-black pb-4 mb-8 text-center relative z-10">
                        <div className="flex items-center justify-center gap-4 mb-2">
                            <img src={settings?.logoUrl || logo} alt="Logo" className="h-20 w-20 object-contain" />
                            <div>
                                <h1 className="text-3xl font-bold uppercase tracking-wider">{settings?.schoolName || 'Campus Nexus High School'}</h1>
                                <p className="text-sm font-semibold mt-1">{settings?.subtitle || 'Academic Excellence Portal'}</p>
                                <p className="text-xs mt-0.5">{settings?.address || 'Campus Road, City - 500001'}</p>
                            </div>
                        </div>
                        <h2 className="text-2xl font-black uppercase mt-6 bg-black text-white inline-block px-8 py-1">
                            Hall Ticket
                        </h2>
                        <p className="mt-2 text-lg font-bold">{exam.title}</p>
                    </div>

                    {/* Student Info Grid */}
                    <div className="flex justify-between items-start border-2 border-black p-4 mb-8 relative z-10">
                        <div className="space-y-3 flex-1">
                            <div className="flex">
                                <span className="font-bold w-32">Student Name:</span>
                                <span className="uppercase border-b border-dotted border-black min-w-[200px]">{student.username}</span>
                            </div>
                            <div className="flex">
                                <span className="font-bold w-32">Roll Number:</span>
                                <span className="font-mono text-lg font-bold">{student.roll}</span>
                            </div>
                            <div className="flex">
                                <span className="font-bold w-32">Course/Grade:</span>
                                <span>{student.grade} - {student.section || 'A'}</span>
                            </div>
                            <div className="flex">
                                <span className="font-bold w-32">Exam Center:</span>
                                <span>{settings?.examCentre || 'Main Campus, Block B'}</span>
                            </div>
                        </div>

                        {/* Photo Box */}
                        <div className="w-32 h-40 border-2 border-black flex flex-col items-center justify-center text-xs text-center ml-4 overflow-hidden">
                            {student.photoUrl ? (
                                <img src={student.photoUrl} alt={student.username} className="w-full h-full object-cover" />
                            ) : (
                                <span className="opacity-50">Affix Recent<br />Passport Photo</span>
                            )}
                        </div>
                    </div>

                    {/* Exam Timetable */}
                    <div className="mb-8 relative z-10">
                        <h3 className="font-bold text-lg mb-2 border-l-4 border-black pl-2">Examination Schedule</h3>
                        <table className="w-full border-collapse border border-black text-sm">
                            <thead>
                                <tr className="bg-gray-200">
                                    <th className="border border-black px-4 py-2 text-left">Date</th>
                                    <th className="border border-black px-4 py-2 text-left">Time</th>
                                    <th className="border border-black px-4 py-2 text-left">Subject Code</th>
                                    <th className="border border-black px-4 py-2 text-left">Subject Name</th>
                                    <th className="border border-black px-4 py-2 text-center w-32">Invigilator Sign</th>
                                </tr>
                            </thead>
                            <tbody>
                                {exam.timetable.map((t, idx) => {
                                    const matchedSub = subjects.find((s) => s.name?.toLowerCase() === t.subject?.toLowerCase());
                                    return (
                                        <tr key={idx}>
                                            <td className="border border-black px-4 py-3 font-bold">{new Date(t.date).toLocaleDateString()}</td>
                                            <td className="border border-black px-4 py-3">{t.time}</td>
                                            <td className="border border-black px-4 py-3 text-center">{matchedSub?.code || `${100 + idx}`}</td>
                                            <td className="border border-black px-4 py-3 uppercase">{t.subject}</td>
                                            <td className="border border-black px-4 py-3"></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Instructions */}
                    <div className="mb-12 relative z-10">
                        <h3 className="font-bold text-md mb-2">Instructions to Candidates:</h3>
                        <ul className="list-disc list-inside text-xs space-y-1 text-justify leading-relaxed">
                            <li>Candidates must present this Hall Ticket and a valid ID proof for verification at the entrance.</li>
                            <li>Candidates should report to the exam center at least 30 minutes before the scheduled time.</li>
                            <li>Electronic gadgets, smartwatches, and programmable calculators are strictly prohibited.</li>
                            <li>No candidate will be allowed to leave the examination hall before half of the duration is completed.</li>
                            <li>Malpractice of any kind will attract severe disciplinary action.</li>
                        </ul>
                    </div>

                    {/* Signatures */}
                    <div className="flex justify-between items-end mt-20 relative z-10">
                        <div className="text-center">
                            <div className="w-40 border-b border-black mb-1"></div>
                            <p className="font-bold text-sm">Student Signature</p>
                        </div>
                        <div className="text-center">
                            {/* <img src={sign} className="h-10 mx-auto" /> */}
                            <div className="font-script text-2xl mb-1">Controller of Exams</div>
                            <div className="w-40 border-b border-black mb-1"></div>
                            <p className="font-bold text-sm">Controller of Examinations</p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] text-gray-500 border-t pt-2 mx-10">
                        Generated by Student Management System on {new Date().toLocaleDateString()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HallTicket;
