import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BsPersonCircle, BsBellFill, BsFileEarmarkTextFill, BsCheckCircleFill,
    BsGenderMale, BsEnvelopeFill, BsTelephoneFill, BsCalendarEventFill
} from 'react-icons/bs';
import logo from '../assets/logo.png';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const studentId = user?.id;

    const [activeTab, setActiveTab] = useState('overview');
    const [student, setStudent] = useState(null);
    const [settings, setSettings] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [summary, setSummary] = useState({ overall: { present: 0, total: 0, percentage: 0 }, byMonth: [], bySubject: [] });
    const [timetable, setTimetable] = useState([]);
    const [homework, setHomework] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [fees, setFees] = useState(null);
    const [leaveForm, setLeaveForm] = useState({ fromDate: '', toDate: '', reason: '' });
    const [notifications, setNotifications] = useState([]);
    const [feedback, setFeedback] = useState({ type: '', text: '' });

    const loadLeaves = useCallback(() => {
        api.get('/leave/mine').then((r) => setLeaves(r.data)).catch(() => {});
    }, []);

    useEffect(() => {
        if (!studentId) return;
        api.get(`/student/student/${studentId}`).then((r) => {
            setStudent(r.data);
            const classId = r.data?.class_id?._id || r.data?.class_id;
            if (classId) {
                api.get(`/timetable/class/${classId}`).then((tr) => setTimetable(tr.data)).catch(() => {});
            }
        }).catch(() => {});
        api.get('/settings').then((r) => setSettings(r.data)).catch(() => {});
        api.get(`/academic/attendance/${studentId}`).then((r) => setAttendance(r.data)).catch(() => {});
        api.get(`/academic/attendance/${studentId}/summary`).then((r) => setSummary(r.data)).catch(() => {});
        api.get(`/homework/student/${studentId}`).then((r) => setHomework(r.data)).catch(() => {});
        api.get(`/fee/student/${studentId}`).then((r) => setFees(r.data)).catch(() => {});
        api.get(`/notification/user/student/${studentId}`).then((r) => setNotifications(r.data)).catch(() => {});
        loadLeaves();
    }, [studentId, loadLeaves]);

    const handleLeaveSubmit = async (e) => {
        e.preventDefault();
        setFeedback({ type: '', text: '' });
        try {
            await api.post('/leave', leaveForm);
            setLeaveForm({ fromDate: '', toDate: '', reason: '' });
            setFeedback({ type: 'success', text: 'Leave request submitted to your class teacher.' });
            loadLeaves();
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to submit leave request.' });
        }
    };

    const downloadReceipt = async (paymentId, receiptNumber) => {
        const res = await api.get(`/fee/receipt/${paymentId}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `${receiptNumber}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    const isGood = summary.overall.percentage >= 75 || summary.overall.total === 0;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            <nav className="sticky top-0 z-40 backdrop-blur-md bg-gray-900/90 border-b border-gray-800 px-6 py-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <img src={settings?.logoUrl || logo} alt="School Logo" className="h-10 w-10 rounded-full object-contain border border-gray-700" />
                        <div>
                            <h1 className="text-xl font-black text-white">{settings?.schoolName || 'STUDENT PORTAL'}</h1>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest">{settings?.subtitle || 'Student Portal'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/student/exams')} className="text-sm font-semibold text-gray-300 hover:text-white">Exams</button>
                        <button onClick={() => navigate('/student/marks')} className="text-sm font-semibold text-gray-300 hover:text-white">Results</button>
                        <button onClick={() => navigate('/student/notifications')} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 rounded-full border border-gray-700 text-sm">
                            <BsBellFill /> {unreadCount > 0 && <span className="px-1.5 rounded-full bg-red-500 text-xs">{unreadCount}</span>}
                        </button>
                        <button onClick={handleLogout} className="text-xs font-bold text-gray-400 hover:text-red-400">LOGOUT</button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
                {/* Real Profile Card */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
                    <div className="w-24 h-24 rounded-full bg-gray-900 flex items-center justify-center overflow-hidden border-2 border-blue-500/40">
                        {student?.photoUrl ? (
                            <img src={student.photoUrl} alt={student.username} className="w-full h-full object-cover" />
                        ) : (
                            <BsPersonCircle className="w-20 h-20 text-gray-300" />
                        )}
                    </div>
                    <div className="flex-1">
                        <h2 className="text-3xl font-black text-white">{student?.username || 'Student'}</h2>
                        <p className="text-blue-300 text-sm mt-0.5">
                            Class {student?.grade || '-'} - Section {student?.section || '-'} | Roll: <span className="font-mono">{student?.roll || '-'}</span>
                        </p>
                        <div className="flex flex-wrap gap-5 mt-3 text-xs text-gray-300">
                            <span className="flex items-center gap-1"><BsGenderMale /> {student?.gender || '-'}</span>
                            <span className="flex items-center gap-1"><BsEnvelopeFill /> {student?.email || 'Not provided'}</span>
                            <span className="flex items-center gap-1"><BsTelephoneFill /> {student?.contact || 'Not provided'}</span>
                            <span className="flex items-center gap-1"><BsCalendarEventFill /> Status: {student?.status || 'Active'}</span>
                        </div>
                    </div>
                    <div className={`px-5 py-3 rounded-xl border text-center ${isGood ? 'bg-green-900/30 border-green-600/40 text-green-300' : 'bg-red-900/30 border-red-600/40 text-red-300'}`}>
                        <p className="text-xs uppercase font-bold">Attendance</p>
                        <p className="text-3xl font-black">{summary.overall.percentage}%</p>
                        <p className="text-[11px]">{summary.overall.present}/{summary.overall.total} periods</p>
                    </div>
                </div>

                {feedback.text && (
                    <div className={`p-3 rounded-lg text-sm ${feedback.type === 'success' ? 'bg-green-900/40 text-green-300 border border-green-600/40' : 'bg-red-900/40 text-red-300 border border-red-600/40'}`}>
                        {feedback.text}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-gray-800 pb-3">
                    {['overview', 'attendance', 'timetable', 'homework', 'leaves', 'fees'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold capitalize transition ${activeTab === tab ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-2">
                            <h3 className="font-bold text-white flex items-center gap-2"><BsCheckCircleFill className="text-green-400" /> Recent Attendance</h3>
                            {attendance.slice(0, 5).map((att) => {
                                const vals = Object.values(att.periods || {}).filter(Boolean);
                                const p = vals.filter((v) => v === 'Present').length;
                                return (
                                    <div key={att._id} className="flex justify-between text-sm border-b border-gray-700/60 pb-1">
                                        <span className="text-gray-300">{new Date(att.date).toLocaleDateString()}</span>
                                        <span className="font-bold text-white">{p}/{vals.length}</span>
                                    </div>
                                );
                            })}
                            {attendance.length === 0 && <p className="text-sm text-gray-500">No attendance records yet.</p>}
                        </div>

                        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 flex flex-col justify-between">
                            <div>
                                <BsFileEarmarkTextFill size={36} className="text-blue-400 mb-3" />
                                <h3 className="text-xl font-bold text-white">Results & Report Card</h3>
                                <p className="text-sm text-gray-400 mt-1">View your marks, grades, and print your report card.</p>
                            </div>
                            <button onClick={() => navigate('/student/marks')} className="mt-6 bg-blue-600 hover:bg-blue-500 py-2.5 rounded-xl font-bold text-sm">
                                View My Marks
                            </button>
                        </div>

                        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-2">
                            <h3 className="font-bold text-white">Latest Notifications</h3>
                            {notifications.slice(0, 4).map((n) => (
                                <div key={n._id} className="text-xs border-b border-gray-700/60 pb-2 text-gray-300">
                                    <p className={n.isRead ? '' : 'font-bold text-white'}>{n.message}</p>
                                    <span className="text-gray-500">{new Date(n.date).toLocaleDateString()}</span>
                                </div>
                            ))}
                            {notifications.length === 0 && <p className="text-sm text-gray-500">No notifications yet.</p>}
                        </div>
                    </div>
                )}

                {activeTab === 'attendance' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-3">
                            <h3 className="text-lg font-bold text-white">By Subject / Period</h3>
                            {summary.bySubject.map((s) => (
                                <div key={s.subject} className="bg-gray-900 rounded-lg p-3 flex justify-between items-center text-sm">
                                    <span>{s.subject}</span>
                                    <span className={s.percentage >= 75 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>{s.percentage}% ({s.present}/{s.total})</span>
                                </div>
                            ))}
                            {summary.bySubject.length === 0 && <p className="text-sm text-gray-500">No attendance data yet.</p>}
                        </div>
                        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-3">
                            <h3 className="text-lg font-bold text-white">By Month</h3>
                            {summary.byMonth.map((m) => (
                                <div key={m.month} className="bg-gray-900 rounded-lg p-3 flex justify-between items-center text-sm">
                                    <span>{m.month}</span>
                                    <span className={m.percentage >= 75 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>{m.percentage}% ({m.present}/{m.total})</span>
                                </div>
                            ))}
                            {summary.byMonth.length === 0 && <p className="text-sm text-gray-500">No monthly data yet.</p>}
                        </div>
                    </div>
                )}

                {activeTab === 'timetable' && (
                    <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                                <tr><th className="p-4">Day</th><th className="p-4">Period</th><th className="p-4">Time</th><th className="p-4">Subject</th><th className="p-4">Teacher</th></tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {timetable.map((t) => (
                                    <tr key={t._id}>
                                        <td className="p-4 font-bold text-white">{t.dayOfWeek}</td>
                                        <td className="p-4">P{t.period}</td>
                                        <td className="p-4 text-gray-400">{t.startTime} - {t.endTime}</td>
                                        <td className="p-4 text-blue-300">{t.subject_id?.name || '-'}</td>
                                        <td className="p-4 text-gray-300">{t.teacher_id?.username || '-'}</td>
                                    </tr>
                                ))}
                                {timetable.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-500">No timetable available yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'homework' && (
                    <div className="space-y-3">
                        {homework.map((hw) => (
                            <div key={hw._id} className="bg-gray-800 border border-gray-700 rounded-xl p-5">
                                <div className="flex justify-between items-start gap-4">
                                    <div>
                                        <h4 className="font-bold text-white text-lg">{hw.title} {hw.subject && <span className="text-xs text-blue-300">({hw.subject})</span>}</h4>
                                        <p className="text-sm text-gray-300 mt-1">{hw.description}</p>
                                    </div>
                                    <span className="text-xs text-amber-300 whitespace-nowrap">Due: {new Date(hw.dueDate).toLocaleDateString()}</span>
                                </div>
                                {hw.attachmentUrl && (
                                    <a href={hw.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs text-blue-400 underline">
                                        View Attachment
                                    </a>
                                )}
                            </div>
                        ))}
                        {homework.length === 0 && <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 text-center text-gray-500">No homework assigned yet.</div>}
                    </div>
                )}

                {activeTab === 'fees' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                            <div className="bg-gray-800 p-5 rounded-xl border border-gray-700"><p className="text-xs text-gray-400">Total Due</p><p className="text-2xl font-bold">₹{fees?.summary?.totalDue || 0}</p></div>
                            <div className="bg-green-950/40 p-5 rounded-xl border border-green-700/40"><p className="text-xs text-green-400">Total Paid</p><p className="text-2xl font-bold text-green-300">₹{fees?.summary?.totalPaid || 0}</p></div>
                            <div className="bg-amber-950/40 p-5 rounded-xl border border-amber-700/40"><p className="text-xs text-amber-400">Balance</p><p className="text-2xl font-bold text-amber-300">₹{fees?.summary?.balance || 0}</p></div>
                        </div>
                        <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-gray-900 text-gray-400 text-xs uppercase"><tr><th className="p-4">Receipt</th><th className="p-4">Fee</th><th className="p-4">Amount</th><th className="p-4">Method</th><th className="p-4">Date</th><th className="p-4">Receipt PDF</th></tr></thead>
                                <tbody className="divide-y divide-gray-700">
                                    {(fees?.payments || []).map((p) => (
                                        <tr key={p._id}>
                                            <td className="p-4 font-mono text-blue-300">{p.receiptNumber}</td>
                                            <td className="p-4">{p.feeStructure_id?.name || '-'}</td>
                                            <td className="p-4 font-bold">₹{p.amountPaid}</td>
                                            <td className="p-4">{p.method}</td>
                                            <td className="p-4 text-gray-400">{new Date(p.paymentDate).toLocaleDateString()}</td>
                                            <td className="p-4"><button onClick={() => downloadReceipt(p._id, p.receiptNumber)} className="text-blue-400 hover:underline text-xs font-bold">Download</button></td>
                                        </tr>
                                    ))}
                                    {(fees?.payments || []).length === 0 && <tr><td colSpan="6" className="p-8 text-center text-gray-500">No payments recorded yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'leaves' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <form onSubmit={handleLeaveSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-4">
                            <h3 className="text-lg font-bold text-white">Request Leave</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">From</label>
                                    <input type="date" className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm" value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} required />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">To</label>
                                    <input type="date" className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm" value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} required />
                                </div>
                            </div>
                            <textarea className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm h-24" placeholder="Reason for leave..." value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} required />
                            <button type="submit" className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg font-bold text-sm">Submit Request</button>
                        </form>

                        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-3">
                            <h3 className="text-lg font-bold text-white">My Leave Requests</h3>
                            {leaves.map((lv) => (
                                <div key={lv._id} className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm space-y-1">
                                    <div className="flex justify-between">
                                        <span className="font-semibold text-white">{new Date(lv.fromDate).toLocaleDateString()} – {new Date(lv.toDate).toLocaleDateString()}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${lv.status === 'Approved' ? 'bg-green-900/40 text-green-300' : lv.status === 'Rejected' ? 'bg-red-900/40 text-red-300' : 'bg-amber-900/40 text-amber-300'}`}>{lv.status}</span>
                                    </div>
                                    <p className="text-gray-400">{lv.reason}</p>
                                    {lv.reviewNote && <p className="text-xs text-blue-300">Note: {lv.reviewNote}</p>}
                                </div>
                            ))}
                            {leaves.length === 0 && <p className="text-sm text-gray-500">No leave requests submitted yet.</p>}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default StudentDashboard;
