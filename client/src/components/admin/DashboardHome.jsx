import React, { useEffect, useState } from 'react';
import { BsPeopleFill, BsPersonVideo3, BsCollectionFill, BsBookFill, BsCalendarRangeFill } from 'react-icons/bs';
import { Link } from 'react-router-dom';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend
} from 'recharts';
import dashboardBg from '../../assets/dashboard-bg.png';
import api from '../../api';

const PIE_COLORS = ['#3b82f6', '#ec4899', '#a855f7', '#10b981'];

const DashboardHome = () => {
    const [stats, setStats] = useState({
        students: 0,
        teachers: 0,
        classes: 0,
        subjects: 0,
        currentAcademicYear: null,
        studentsByGrade: [],
        genderBreakdown: [],
        todayAttendance: { present: 0, absent: 0, total: 0 },
        recentAudit: []
    });

    const [recipient, setRecipient] = useState('all-teachers');
    const [teachers, setTeachers] = useState([]);
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [attachment, setAttachment] = useState(null);
    const [message, setMessage] = useState('');
    const [notificationTab, setNotificationTab] = useState('teacher');
    const [noticeFeedback, setNoticeFeedback] = useState({ type: '', text: '' });

    useEffect(() => {
        api.get('/dashboard/stats')
            .then((res) => setStats(res.data))
            .catch((err) => console.error('Error fetching stats:', err));

        api.get('/teacher/teachers')
            .then((res) => setTeachers(Array.isArray(res.data) ? res.data : res.data.teachers || []))
            .catch((err) => console.error('Error fetching teachers:', err));
    }, []);

    useEffect(() => {
        setRecipient(notificationTab === 'teacher' ? 'all-teachers' : 'all-students');
        setSelectedTeacher('');
    }, [notificationTab]);

    const handleSendNotification = async () => {
        if (!message.trim()) {
            setNoticeFeedback({ type: 'error', text: 'Please enter a message.' });
            return;
        }
        const formData = new FormData();
        formData.append('message', message.trim());
        formData.append('type', 'alert');

        if (recipient === 'teacher') {
            if (!selectedTeacher) {
                setNoticeFeedback({ type: 'error', text: 'Please select a teacher.' });
                return;
            }
            formData.append('recipient_role', 'teacher');
            formData.append('recipient_id', selectedTeacher);
        } else {
            formData.append('recipient_role', recipient);
        }

        if (attachment) formData.append('attachment', attachment);

        try {
            await api.post('/notification/send', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setNoticeFeedback({ type: 'success', text: 'Announcement sent successfully.' });
            setMessage('');
            setAttachment(null);
        } catch (err) {
            setNoticeFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to send announcement.' });
        }
    };

    return (
        <div className="space-y-8">
            <div
                className="relative bg-cover bg-center p-10 rounded-2xl shadow-2xl text-white overflow-hidden"
                style={{ backgroundImage: `url(${dashboardBg})` }}
            >
                <div className="absolute inset-0 bg-black/60"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-white">
                            Admin Dashboard
                        </h1>
                        <p className="text-gray-200 mt-2 text-lg font-light">
                            Manage students, teachers, classes, subjects, and school announcements.
                        </p>
                    </div>
                    <div className="bg-gray-900/70 border border-gray-600 px-5 py-3 rounded-xl text-right">
                        <p className="text-xs uppercase tracking-widest text-gray-400">Active Academic Year</p>
                        <p className="text-lg font-bold text-blue-300 flex items-center gap-2 justify-end">
                            <BsCalendarRangeFill /> {stats.currentAcademicYear || 'Not Set'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <Link to="/dashboard/students" className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 hover:border-blue-500 transition flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Total Students</p>
                        <p className="text-4xl font-extrabold text-white mt-1">{stats.students}</p>
                    </div>
                    <div className="bg-blue-900/30 p-4 rounded-full text-blue-400"><BsPeopleFill size={28} /></div>
                </Link>
                <Link to="/dashboard/teachers" className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 hover:border-green-500 transition flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Total Teachers</p>
                        <p className="text-4xl font-extrabold text-white mt-1">{stats.teachers}</p>
                    </div>
                    <div className="bg-green-900/30 p-4 rounded-full text-green-400"><BsPersonVideo3 size={28} /></div>
                </Link>
                <Link to="/dashboard/classes" className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 hover:border-yellow-500 transition flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Total Classes</p>
                        <p className="text-4xl font-extrabold text-white mt-1">{stats.classes}</p>
                    </div>
                    <div className="bg-yellow-900/30 p-4 rounded-full text-yellow-400"><BsCollectionFill size={28} /></div>
                </Link>
                <Link to="/dashboard/subjects" className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 hover:border-purple-500 transition flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Subjects</p>
                        <p className="text-4xl font-extrabold text-white mt-1">{stats.subjects}</p>
                    </div>
                    <div className="bg-purple-900/30 p-4 rounded-full text-purple-400"><BsBookFill size={28} /></div>
                </Link>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                    <h3 className="text-lg font-bold text-white mb-4">Students by Grade</h3>
                    {stats.studentsByGrade?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={stats.studentsByGrade}>
                                <XAxis dataKey="grade" stroke="#9ca3af" />
                                <YAxis allowDecimals={false} stroke="#9ca3af" />
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }} />
                                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-400 text-center py-16">No student data yet.</p>
                    )}
                </div>

                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                    <h3 className="text-lg font-bold text-white mb-4">Gender Distribution</h3>
                    {stats.genderBreakdown?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                                <Pie data={stats.genderBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                                    {stats.genderBreakdown.map((_, idx) => (
                                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-400 text-center py-16">No student data yet.</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Announcements */}
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                    <h3 className="text-xl font-bold text-white mb-4">Send Announcement</h3>
                    {noticeFeedback.text && (
                        <div className={`mb-4 p-3 rounded-lg text-sm ${noticeFeedback.type === 'success' ? 'bg-green-900/40 text-green-300 border border-green-600/40' : 'bg-red-900/40 text-red-300 border border-red-600/40'}`}>
                            {noticeFeedback.text}
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <button
                            onClick={() => setNotificationTab('teacher')}
                            className={`p-3 rounded-xl border font-bold ${notificationTab === 'teacher' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-gray-700 text-gray-400'}`}
                        >
                            Teachers
                        </button>
                        <button
                            onClick={() => setNotificationTab('student')}
                            className={`p-3 rounded-xl border font-bold ${notificationTab === 'student' ? 'border-pink-500 bg-pink-500/10 text-white' : 'border-gray-700 text-gray-400'}`}
                        >
                            Students
                        </button>
                    </div>
                    <div className="space-y-3">
                        {notificationTab === 'teacher' ? (
                            <select className="w-full bg-gray-700 text-white rounded-lg p-3 border border-gray-600" value={recipient} onChange={(e) => setRecipient(e.target.value)}>
                                <option value="all-teachers">All Teachers</option>
                                <option value="teacher">Specific Teacher</option>
                            </select>
                        ) : (
                            <select className="w-full bg-gray-700 text-white rounded-lg p-3 border border-gray-600" value={recipient} onChange={(e) => setRecipient(e.target.value)}>
                                <option value="all-students">All Students</option>
                            </select>
                        )}

                        {notificationTab === 'teacher' && recipient === 'teacher' && (
                            <select className="w-full bg-gray-700 text-white rounded-lg p-3 border border-gray-600" value={selectedTeacher} onChange={(e) => setSelectedTeacher(e.target.value)}>
                                <option value="">Select Teacher</option>
                                {teachers.map((t) => (
                                    <option key={t._id} value={t._id}>{t.username} ({t.subject})</option>
                                ))}
                            </select>
                        )}

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            className="w-full bg-gray-700 text-gray-300 rounded-lg p-2.5 border border-gray-600 text-sm"
                            onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                        />
                        <textarea
                            className="w-full bg-gray-700 text-white rounded-lg p-3 border border-gray-600 h-24"
                            placeholder="Enter announcement message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                        <button
                            onClick={handleSendNotification}
                            className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-6 rounded-lg transition"
                        >
                            Send Announcement
                        </button>
                    </div>
                </div>

                {/* Recent Activity (Audit Log) */}
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                    <h3 className="text-xl font-bold text-white mb-4">Recent Activity</h3>
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                        {stats.recentAudit?.length > 0 ? (
                            stats.recentAudit.map((entry) => (
                                <div key={entry._id} className="bg-gray-900/60 border border-gray-700 rounded-lg p-3 flex justify-between items-start text-sm">
                                    <div>
                                        <span className="font-bold text-blue-400">{entry.action}</span>{' '}
                                        <span className="text-gray-200">{entry.entityType}</span>
                                        <p className="text-xs text-gray-400 mt-0.5">by {entry.actor_username} ({entry.actor_role})</p>
                                    </div>
                                    <span className="text-[11px] text-gray-500 whitespace-nowrap ml-2">
                                        {new Date(entry.createdAt).toLocaleString()}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-400 italic">No recent activity yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
