import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BsPersonCircle, BsBellFill, BsCheckCircleFill, BsCalendarCheck,
    BsBookHalf, BsEnvelopeFill, BsTelephoneFill, BsClockHistory
} from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const TeacherDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const teacherId = user?.id;

    const [teacher, setTeacher] = useState(null);
    const [classes, setClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState(null);
    const [students, setStudents] = useState([]);
    const [activeTab, setActiveTab] = useState('attendance');

    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
    const [attendanceStatus, setAttendanceStatus] = useState({});
    const [attendanceHistory, setAttendanceHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);

    const [threshold, setThreshold] = useState(75);
    const [analytics, setAnalytics] = useState(null);

    const [homeworkList, setHomeworkList] = useState([]);
    const [hwForm, setHwForm] = useState({ subject: '', title: '', description: '', dueDate: '' });
    const [hwFile, setHwFile] = useState(null);

    const [noticeText, setNoticeText] = useState('');
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [timetable, setTimetable] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [feedback, setFeedback] = useState({ type: '', text: '' });

    useEffect(() => {
        if (!teacherId) return;
        api.get(`/teacher/teacher/${teacherId}`).then((r) => setTeacher(r.data)).catch(() => {});
        api.get(`/class/class/teacher/${teacherId}`).then((r) => setClasses(r.data)).catch(() => {});
        api.get(`/timetable/teacher/${teacherId}`).then((r) => setTimetable(r.data)).catch(() => {});
        api.get(`/notification/user/teacher/${teacherId}`).then((r) => setNotifications(r.data)).catch(() => {});
    }, [teacherId]);

    const handleClassSelect = (cls) => {
        setSelectedClass(cls);
        setFeedback({ type: '', text: '' });
        api.get(`/student/students/grade/${encodeURIComponent(cls.name)}/section/${encodeURIComponent(cls.section)}`)
            .then((r) => setStudents(r.data))
            .catch(() => setStudents([]));
    };

    const loadAttendance = useCallback(async () => {
        if (!selectedClass || !attendanceDate) return;
        try {
            const res = await api.get(`/academic/attendance/class/${selectedClass._id}/date/${attendanceDate}`);
            const statusMap = {};
            const histories = [];
            res.data.forEach((record) => {
                if (record.periods) {
                    Object.entries(record.periods).forEach(([key, val]) => {
                        const periodNum = key.replace('period', '');
                        statusMap[`${record.student_id}-${periodNum}`] = val;
                    });
                }
                if (record.history?.length) {
                    record.history.forEach((h) => histories.push({ student_id: record.student_id, ...h }));
                }
            });
            setAttendanceStatus(statusMap);
            setAttendanceHistory(histories.sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt)));
        } catch (err) {
            console.error(err);
        }
    }, [selectedClass, attendanceDate]);

    const loadAnalytics = useCallback(async () => {
        if (!selectedClass) return;
        try {
            const res = await api.get(`/academic/class/${selectedClass._id}/analytics`, { params: { threshold } });
            setAnalytics(res.data);
        } catch (err) {
            console.error(err);
        }
    }, [selectedClass, threshold]);

    const loadHomework = useCallback(async () => {
        if (!selectedClass) return;
        try {
            const res = await api.get(`/homework/class/${selectedClass._id}`);
            setHomeworkList(res.data);
        } catch (err) {
            console.error(err);
        }
    }, [selectedClass]);

    const loadLeaves = useCallback(async () => {
        if (!selectedClass) return;
        try {
            const res = await api.get(`/leave/class/${selectedClass._id}`);
            setLeaveRequests(res.data);
        } catch (err) {
            console.error(err);
        }
    }, [selectedClass]);

    useEffect(() => { loadAttendance(); }, [loadAttendance]);
    useEffect(() => { if (activeTab === 'performance') loadAnalytics(); }, [activeTab, loadAnalytics]);
    useEffect(() => { if (activeTab === 'homework') loadHomework(); }, [activeTab, loadHomework]);
    useEffect(() => { if (activeTab === 'leaves') loadLeaves(); }, [activeTab, loadLeaves]);

    const handleReviewLeave = async (leaveId, status) => {
        try {
            await api.put(`/leave/${leaveId}/review`, { status });
            setFeedback({ type: 'success', text: `Leave request ${status.toLowerCase()}.` });
            loadLeaves();
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to update leave request.' });
        }
    };

    const handleAttendanceChange = async (studentId, period, status) => {
        setAttendanceStatus((prev) => ({ ...prev, [`${studentId}-${period}`]: status }));
        try {
            await api.post('/academic/attendance', {
                student_id: studentId,
                class_id: selectedClass._id,
                date: attendanceDate,
                period,
                status
            });
            loadAttendance();
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to record attendance.' });
        }
    };

    const handleMarkAllPresent = async (period = null) => {
        if (!selectedClass || students.length === 0) return;
        const periods = period ? [period] : [1, 2, 3, 4, 5, 6];
        const records = [];
        students.forEach((s) => {
            periods.forEach((p) => records.push({ student_id: s._id, period: p, status: 'Present' }));
        });
        try {
            await api.post('/academic/attendance/bulk', {
                class_id: selectedClass._id,
                date: attendanceDate,
                records
            });
            setFeedback({ type: 'success', text: period ? `Marked all present for P${period}.` : 'Marked all present for all 6 periods.' });
            loadAttendance();
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to bulk mark attendance.' });
        }
    };

    const handleCreateHomework = async (e) => {
        e.preventDefault();
        if (!selectedClass) return;
        const formData = new FormData();
        formData.append('class_id', selectedClass._id);
        formData.append('subject', hwForm.subject);
        formData.append('title', hwForm.title);
        formData.append('description', hwForm.description);
        formData.append('dueDate', hwForm.dueDate);
        if (hwFile) formData.append('attachment', hwFile);
        try {
            await api.post('/homework', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setHwForm({ subject: '', title: '', description: '', dueDate: '' });
            setHwFile(null);
            setFeedback({ type: 'success', text: 'Homework posted.' });
            loadHomework();
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to post homework.' });
        }
    };

    const handleDeleteHomework = async (id) => {
        await api.delete(`/homework/${id}`);
        loadHomework();
    };

    const handleSendClassNotice = async (e) => {
        e.preventDefault();
        if (!selectedClass || !noticeText.trim()) return;
        try {
            await api.post('/notification/send', {
                recipient_role: 'class-students',
                target_class_id: selectedClass._id,
                message: noticeText.trim(),
                type: 'alert'
            });
            setNoticeText('');
            setFeedback({ type: 'success', text: `Notice sent to ${selectedClass.name}-${selectedClass.section}.` });
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to send notice.' });
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            <nav className="sticky top-0 z-40 backdrop-blur-md bg-gray-900/90 border-b border-gray-800 px-6 py-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
                    <h1 className="text-2xl font-black text-white">TEACHER<span className="text-green-500">PORTAL</span></h1>
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/teacher/exams')} className="text-sm font-semibold text-gray-300 hover:text-white">Exams</button>
                        <button onClick={() => navigate('/teacher/notifications')} className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-full border border-gray-700 text-sm">
                            <BsBellFill /> {unreadCount > 0 && <span className="px-1.5 rounded-full bg-red-500 text-xs">{unreadCount}</span>}
                        </button>
                        <button onClick={handleLogout} className="text-xs font-bold text-gray-400 hover:text-red-400">LOGOUT</button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
                {/* Profile Card */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
                    <div className="w-20 h-20 rounded-full bg-gray-900 flex items-center justify-center border-2 border-green-500/40">
                        <BsPersonCircle className="w-16 h-16 text-gray-300" />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-3xl font-bold text-white">{teacher?.username || 'Faculty'}</h2>
                        <p className="text-green-400 text-sm">{teacher?.subject || ''}</p>
                        <div className="flex flex-wrap gap-6 mt-2 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><BsEnvelopeFill /> {teacher?.email || 'N/A'}</span>
                            <span className="flex items-center gap-1"><BsTelephoneFill /> {teacher?.contact || 'N/A'}</span>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs uppercase text-gray-400">Assigned Classes</p>
                        <p className="text-3xl font-bold text-white">{classes.length}</p>
                    </div>
                </div>

                {feedback.text && (
                    <div className={`p-3 rounded-lg text-sm ${feedback.type === 'success' ? 'bg-green-900/40 text-green-300 border border-green-600/40' : 'bg-red-900/40 text-red-300 border border-red-600/40'}`}>
                        {feedback.text}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Sidebar: Classes */}
                    <div className="md:col-span-3 bg-gray-800 border border-gray-700 rounded-2xl p-4 space-y-3">
                        <h3 className="font-bold text-white flex items-center gap-2"><BsBookHalf /> My Classes</h3>
                        {classes.map((cls) => (
                            <button
                                key={cls._id}
                                onClick={() => handleClassSelect(cls)}
                                className={`w-full text-left p-3 rounded-xl border transition ${selectedClass?._id === cls._id ? 'bg-blue-900/40 border-blue-500 text-white' : 'bg-gray-900/60 border-gray-700 text-gray-300 hover:border-gray-500'}`}
                            >
                                <p className="font-bold">{cls.name}</p>
                                <p className="text-xs text-gray-400">Section {cls.section}</p>
                            </button>
                        ))}
                        {classes.length === 0 && <p className="text-sm text-gray-500 italic">No classes assigned yet.</p>}
                    </div>

                    {/* Main Area */}
                    <div className="md:col-span-9 bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-5">
                        {/* Tabs */}
                        <div className="flex flex-wrap gap-2 border-b border-gray-700 pb-3">
                            {['attendance', 'performance', 'homework', 'leaves', 'notice', 'timetable'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-bold capitalize transition ${activeTab === tab ? 'bg-blue-600 text-white' : 'bg-gray-900 text-gray-400 hover:text-white'}`}
                                >
                                    {tab === 'notice' ? 'Class Notice' : tab}
                                </button>
                            ))}
                            {selectedClass && (
                                <button
                                    onClick={() => navigate(`/teacher/class/${selectedClass._id}/marks`)}
                                    className="ml-auto px-4 py-1.5 rounded-lg text-sm font-bold bg-green-600 hover:bg-green-500 text-white"
                                >
                                    Manage Marks
                                </button>
                            )}
                        </div>

                        {activeTab === 'timetable' ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left text-sm">
                                    <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                                        <tr><th className="p-3">Day</th><th className="p-3">Period</th><th className="p-3">Time</th><th className="p-3">Class</th><th className="p-3">Subject</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {timetable.map((t) => (
                                            <tr key={t._id}>
                                                <td className="p-3 font-bold text-white">{t.dayOfWeek}</td>
                                                <td className="p-3">P{t.period}</td>
                                                <td className="p-3 text-gray-400">{t.startTime} - {t.endTime}</td>
                                                <td className="p-3">{t.class_id ? `${t.class_id.name}-${t.class_id.section}` : '-'}</td>
                                                <td className="p-3 text-blue-300">{t.subject_id?.name || '-'}</td>
                                            </tr>
                                        ))}
                                        {timetable.length === 0 && <tr><td colSpan="5" className="p-6 text-center text-gray-500">No timetable entries assigned yet.</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        ) : !selectedClass ? (
                            <p className="text-center text-gray-400 py-16">Select a class from the left to manage attendance, performance, homework, and notices.</p>
                        ) : activeTab === 'attendance' ? (
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center gap-3">
                                    <BsCalendarCheck className="text-green-400" />
                                    <input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} className="bg-gray-900 border border-gray-600 text-white text-sm rounded px-3 py-1.5" />
                                    <button onClick={() => handleMarkAllPresent(null)} className="bg-green-700 hover:bg-green-600 text-xs font-bold px-3 py-2 rounded-lg">Mark All Present (P1–P6)</button>
                                    <button onClick={() => setShowHistory((v) => !v)} className="ml-auto flex items-center gap-1 text-xs text-blue-300 hover:text-white">
                                        <BsClockHistory /> {showHistory ? 'Hide' : 'Show'} Edit History ({attendanceHistory.length})
                                    </button>
                                </div>

                                <div className="overflow-x-auto rounded-xl border border-gray-700">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-900 text-gray-400 text-xs uppercase">
                                            <tr>
                                                <th className="p-3">Roll</th>
                                                <th className="p-3">Name</th>
                                                {[1, 2, 3, 4, 5, 6].map((p) => (
                                                    <th key={p} className="p-3 text-center">
                                                        <div>P{p}</div>
                                                        <button onClick={() => handleMarkAllPresent(p)} className="text-[10px] text-green-400 hover:underline font-normal">All P</button>
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-700">
                                            {students.map((student) => (
                                                <tr key={student._id}>
                                                    <td className="p-3 font-mono text-gray-400">{student.roll}</td>
                                                    <td className="p-3 font-medium text-white">{student.username}</td>
                                                    {[1, 2, 3, 4, 5, 6].map((p) => {
                                                        const val = attendanceStatus[`${student._id}-${p}`];
                                                        return (
                                                            <td key={p} className="p-2 text-center">
                                                                <div className="flex flex-col items-center gap-1">
                                                                    <button onClick={() => handleAttendanceChange(student._id, p, 'Present')} className={`w-7 h-7 rounded-full border text-[10px] font-bold ${val === 'Present' ? 'bg-green-600 border-green-600 text-white' : 'border-gray-600 text-gray-500'}`}>P</button>
                                                                    <button onClick={() => handleAttendanceChange(student._id, p, 'Absent')} className={`w-7 h-7 rounded-full border text-[10px] font-bold ${val === 'Absent' ? 'bg-red-600 border-red-600 text-white' : 'border-gray-600 text-gray-500'}`}>A</button>
                                                                </div>
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ))}
                                            {students.length === 0 && <tr><td colSpan="8" className="p-6 text-center text-gray-500">No students found in this section.</td></tr>}
                                        </tbody>
                                    </table>
                                </div>

                                {showHistory && (
                                    <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-2 max-h-56 overflow-y-auto text-xs">
                                        {attendanceHistory.length === 0 ? (
                                            <p className="text-gray-500">No edits recorded for this date.</p>
                                        ) : (
                                            attendanceHistory.map((h, i) => (
                                                <div key={i} className="flex justify-between text-gray-300 border-b border-gray-800 pb-1">
                                                    <span>P{h.period}: {h.previousStatus || 'unset'} → <b>{h.newStatus}</b> ({h.changedBy})</span>
                                                    <span className="text-gray-500">{new Date(h.changedAt).toLocaleString()}</span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : activeTab === 'performance' ? (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <label className="text-sm text-gray-300">Low attendance threshold (%):</label>
                                    <input type="number" min="1" max="100" value={threshold} onChange={(e) => setThreshold(Number(e.target.value) || 75)} className="w-24 bg-gray-900 border border-gray-600 rounded px-3 py-1 text-white" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-red-400 mb-2">Low Attendance Students (&lt; {threshold}%)</h4>
                                    {analytics?.lowAttendance?.length > 0 ? (
                                        <ul className="space-y-2 text-sm">
                                            {analytics.lowAttendance.map((s) => (
                                                <li key={s._id} className="bg-red-950/40 border border-red-700/40 rounded-lg p-3 flex justify-between">
                                                    <span>{s.username} ({s.roll})</span>
                                                    <span className="font-bold text-red-300">{s.percentage}% ({s.present}/{s.total})</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : <p className="text-sm text-gray-400">No students below {threshold}%.</p>}
                                </div>
                                <div>
                                    <h4 className="font-bold text-blue-300 mb-2">Subject Averages</h4>
                                    {analytics?.subjectPerformance?.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {analytics.subjectPerformance.map((p, i) => (
                                                <div key={i} className="bg-gray-900 border border-gray-700 rounded-lg p-4">
                                                    <p className="font-bold text-white">{p.subject} <span className="text-xs text-gray-400">({p.exam_type})</span></p>
                                                    <p className="text-2xl font-extrabold text-blue-400 mt-1">{p.averagePercent}%</p>
                                                    <p className="text-xs text-gray-500">{p.studentsGraded} student(s) graded</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : <p className="text-sm text-gray-400">No marks recorded yet for this class.</p>}
                                </div>
                            </div>
                        ) : activeTab === 'homework' ? (
                            <div className="space-y-5">
                                <form onSubmit={handleCreateHomework} className="bg-gray-900 border border-gray-700 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <input className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Title *" value={hwForm.title} onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })} required />
                                    <input className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Subject" value={hwForm.subject} onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} />
                                    <input type="date" className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" value={hwForm.dueDate} onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })} required />
                                    <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setHwFile(e.target.files?.[0] || null)} className="bg-gray-800 border border-gray-600 rounded px-3 py-1.5 text-xs" />
                                    <textarea className="md:col-span-2 bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Instructions..." value={hwForm.description} onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })} />
                                    <button type="submit" className="md:col-span-2 bg-blue-600 hover:bg-blue-500 rounded-lg py-2 font-bold text-sm">Post Homework</button>
                                </form>
                                <div className="space-y-3">
                                    {homeworkList.map((hw) => (
                                        <div key={hw._id} className="bg-gray-900 border border-gray-700 rounded-xl p-4 flex justify-between items-start gap-4">
                                            <div>
                                                <p className="font-bold text-white">{hw.title} {hw.subject && <span className="text-xs text-blue-300">({hw.subject})</span>}</p>
                                                <p className="text-sm text-gray-300 mt-1">{hw.description}</p>
                                                <p className="text-xs text-gray-500 mt-1">Due: {new Date(hw.dueDate).toLocaleDateString()}</p>
                                            </div>
                                            <button onClick={() => handleDeleteHomework(hw._id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
                                        </div>
                                    ))}
                                    {homeworkList.length === 0 && <p className="text-sm text-gray-500">No homework posted for this class yet.</p>}
                                </div>
                            </div>
                        ) : activeTab === 'leaves' ? (
                            <div className="space-y-3">
                                {leaveRequests.map((lv) => (
                                    <div key={lv._id} className="bg-gray-900 border border-gray-700 rounded-xl p-4 flex flex-wrap justify-between items-start gap-4">
                                        <div>
                                            <p className="font-bold text-white">{lv.student_id?.username || 'Student'} ({lv.student_id?.roll || '-'})</p>
                                            <p className="text-xs text-gray-400">{new Date(lv.fromDate).toLocaleDateString()} – {new Date(lv.toDate).toLocaleDateString()}</p>
                                            <p className="text-sm text-gray-300 mt-1">{lv.reason}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {lv.status === 'Pending' ? (
                                                <>
                                                    <button onClick={() => handleReviewLeave(lv._id, 'Approved')} className="bg-green-600 hover:bg-green-500 px-3 py-1.5 rounded-lg text-xs font-bold">Approve</button>
                                                    <button onClick={() => handleReviewLeave(lv._id, 'Rejected')} className="bg-red-600 hover:bg-red-500 px-3 py-1.5 rounded-lg text-xs font-bold">Reject</button>
                                                </>
                                            ) : (
                                                <span className={`text-xs px-3 py-1 rounded-full font-bold ${lv.status === 'Approved' ? 'bg-green-900/40 text-green-300' : 'bg-red-900/40 text-red-300'}`}>{lv.status}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {leaveRequests.length === 0 && <p className="text-sm text-gray-500">No leave requests for this class.</p>}
                            </div>
                        ) : (
                            <form onSubmit={handleSendClassNotice} className="space-y-3">
                                <h4 className="font-bold text-white">Send Notice to {selectedClass.name} - {selectedClass.section}</h4>
                                <textarea
                                    className="w-full bg-gray-900 border border-gray-600 rounded-xl p-3 text-white h-28"
                                    placeholder="Write a notice for all students in this class..."
                                    value={noticeText}
                                    onChange={(e) => setNoticeText(e.target.value)}
                                    required
                                />
                                <button type="submit" className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                                    <BsCheckCircleFill /> Send Notice
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TeacherDashboard;
