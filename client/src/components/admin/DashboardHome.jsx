import React, { useEffect, useState } from 'react';
import {
  BsPeople, BsPerson, BsCollection, BsBook, BsCalendarRange,
  BsCheckCircleFill, BsCircle, BsArrowRight, BsPlus
} from 'react-icons/bs';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend, LabelList
} from 'recharts';
import api from '../../api';
import { useTheme } from '../../context/ThemeContext';

const PIE_COLORS = ['#1E3A5F', '#C98A1B', '#A4432F', '#52606D'];

const formatGreetingDate = () =>
  new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

const DEFAULT_STATS = {
  students: 0,
  teachers: 0,
  classes: 0,
  subjects: 0,
  currentAcademicYear: null,
  studentsByGrade: [],
  genderBreakdown: [],
  todayAttendance: { present: 0, absent: 0, total: 0 },
  recentAudit: []
};

const readCachedStats = () => {
  try {
    const raw = sessionStorage.getItem('dashboardStatsCache');
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : DEFAULT_STATS;
  } catch {
    return DEFAULT_STATS;
  }
};

const DashboardHome = () => {
  const { theme } = useTheme();
  const [stats, setStats] = useState(readCachedStats);
  const [hasLoadedStats, setHasLoadedStats] = useState(() => {
    try { return Boolean(sessionStorage.getItem('dashboardStatsCache')); } catch { return false; }
  });
  const [statsError, setStatsError] = useState('');

  const [recipient, setRecipient] = useState('all-teachers');
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [message, setMessage] = useState('');
  const [notificationTab, setNotificationTab] = useState('teacher');
  const [noticeFeedback, setNoticeFeedback] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  const loadStats = () => {
    setStatsError('');
    api.get('/dashboard/stats')
      .then((res) => {
        setStats(res.data);
        setHasLoadedStats(true);
        try { sessionStorage.setItem('dashboardStatsCache', JSON.stringify(res.data)); } catch { /* ignore */ }
      })
      .catch((err) => {
        console.error('Error fetching stats:', err);
        setStatsError(err.response?.data?.message || 'Unable to load dashboard counts.');
      });
  };

  useEffect(() => {
    loadStats();

    api.get('/teacher/teachers')
      .then((res) => setTeachers(Array.isArray(res.data) ? res.data : res.data.teachers || []))
      .catch((err) => console.error('Error fetching teachers:', err));
  }, []);

  useEffect(() => {
    setRecipient(notificationTab === 'teacher' ? 'all-teachers' : 'all-students');
    setSelectedTeacher('');
  }, [notificationTab]);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setNoticeFeedback({ type: 'error', text: 'Please enter a message before sending.' });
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

    setSending(true);
    setNoticeFeedback({ type: '', text: '' });
    try {
      await api.post('/notification/send', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setNoticeFeedback({ type: 'success', text: 'Announcement sent successfully.' });
      setMessage('');
      setAttachment(null);
    } catch (err) {
      setNoticeFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to send announcement.' });
    } finally {
      setSending(false);
    }
  };

  const setupItems = [
    { done: Boolean(stats.currentAcademicYear), label: 'Set the active academic year', to: '/dashboard/academic-years' },
    { done: stats.classes > 0, label: 'Create classes and sections', to: '/dashboard/classes' },
    { done: stats.subjects > 0, label: 'Add subjects for your grades', to: '/dashboard/subjects' },
    { done: stats.teachers > 0, label: 'Add teacher accounts', to: '/dashboard/add-teacher' },
    { done: stats.students > 0, label: 'Enrol students', to: '/dashboard/add-student' }
  ];
  const needsSetup = setupItems.some((item) => !item.done);

  const axisColor = theme === 'dark' ? '#9CA3AF' : '#52606D';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#1C2431' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#2F3B4E' : '#E2DDD3',
    color: theme === 'dark' ? '#F3F4F6' : '#1F2933',
    borderRadius: '6px',
    fontSize: '13px'
  };

  const statCards = [
    { label: 'Students', value: stats.students, to: '/dashboard/students', icon: BsPeople },
    { label: 'Teachers', value: stats.teachers, to: '/dashboard/teachers', icon: BsPerson },
    { label: 'Classes', value: stats.classes, to: '/dashboard/classes', icon: BsCollection },
    { label: 'Subjects', value: stats.subjects, to: '/dashboard/subjects', icon: BsBook }
  ];

  return (
    <div className="space-y-6">
      {/* Plain page heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--color-border)]">
        <div>
          <p className="text-xs font-medium text-[var(--color-muted)]">{formatGreetingDate()}</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)] mt-1">
            School Overview
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-[6px] bg-[var(--color-surface)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text)]">
            <BsCalendarRange className="text-[#C98A1B]" aria-hidden="true" />
            <span>Year: </span>
            <span className="font-semibold tabular-nums">{stats.currentAcademicYear || 'Not set'}</span>
          </div>
          <Link
            to="/dashboard/add-student"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-semibold transition-colors"
          >
            <BsPlus size={18} aria-hidden="true" /> Add student
          </Link>
        </div>
      </div>

      {/* Error banner with retry */}
      {statsError && (
        <div role="alert" className="bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5] rounded-[8px] p-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>{statsError}</span>
          <button
            type="button"
            onClick={loadStats}
            className="min-h-[36px] px-3.5 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#162C49]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Setup checklist (shown until core school data exists) */}
      {hasLoadedStats && needsSetup && (
        <section
          aria-label="School setup checklist"
          className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-bold text-[var(--color-text)]">Getting Started Checklist</h2>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">
                Complete these steps to finish setting up your school portal.
              </p>
            </div>
            <span className="text-xs font-semibold tabular-nums text-[var(--color-muted)]">
              {setupItems.filter((i) => i.done).length}/{setupItems.length} done
            </span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {setupItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="flex items-center justify-between gap-2 p-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-paper)] hover:border-[#1E3A5F] transition-colors text-sm"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {item.done
                      ? <BsCheckCircleFill className="text-[#15803D] shrink-0" aria-hidden="true" />
                      : <BsCircle className="text-[var(--color-muted)] shrink-0" aria-hidden="true" />}
                    <span className={`truncate ${item.done ? 'line-through text-[var(--color-muted)]' : 'font-medium text-[var(--color-text)]'}`}>
                      {item.label}
                    </span>
                  </span>
                  <BsArrowRight className="text-[var(--color-muted)] shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Compact summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[#1E3A5F] rounded-[8px] p-4 sm:p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--color-muted)]">{label}</span>
              <Icon className="text-[#1E3A5F] dark:text-[#93C5FD]" size={18} aria-hidden="true" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold tabular-nums text-[var(--color-text)]">
              {hasLoadedStats ? value : <span className="inline-block h-7 w-12 rounded bg-[var(--color-paper)] animate-pulse" aria-label="Loading" />}
            </p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5">
          <h2 className="text-base font-bold text-[var(--color-text)] mb-4">Students by Grade</h2>
          {stats.studentsByGrade?.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.studentsByGrade} margin={{ top: 22, right: 8, left: -12, bottom: 0 }}>
                <XAxis dataKey="grade" stroke={axisColor} fontSize={12} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#1E3A5F" radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="count" position="top" fill={axisColor} fontSize={12} fontWeight={600} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-[var(--color-muted)] text-center py-16">
              No student records yet. Add students to see grade counts.
            </p>
          )}
        </section>

        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5">
          <h2 className="text-base font-bold text-[var(--color-text)] mb-4">Gender Distribution</h2>
          {stats.genderBreakdown?.length > 0 ? (() => {
            const totalGender = stats.genderBreakdown.reduce((sum, item) => sum + Number(item.value || 0), 0);
            const formatSlice = (name, value) => {
              const pct = totalGender > 0 ? Math.round((Number(value || 0) / totalGender) * 100) : 0;
              return `${name}: ${value} (${pct}%)`;
            };
            const chartData = stats.genderBreakdown.map((item) => ({
              ...item,
              pct: totalGender > 0 ? Math.round((Number(item.value || 0) / totalGender) * 100) : 0
            }));

            return (
              <div className="space-y-3">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={82}
                      label={({ pct }) => `${pct}%`}
                      labelLine={false}
                    >
                      {chartData.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, name) => {
                        const pct = totalGender > 0 ? Math.round((Number(value || 0) / totalGender) * 100) : 0;
                        return [`${value} (${pct}%)`, name];
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '12px' }}
                      formatter={(value, entry) => formatSlice(value, entry?.payload?.value)}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <p className="text-xs text-[var(--color-muted)] text-center tabular-nums pt-1 border-t border-[var(--color-border)]">
                  {chartData.map((item) => formatSlice(item.name, item.value)).join(' · ')}
                </p>
              </div>
            );
          })() : (
            <p className="text-sm text-[var(--color-muted)] text-center py-16">
              No student records yet. Add students to see this chart.
            </p>
          )}
        </section>
      </div>

      {/* Announcements & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5">
          <h2 className="text-base font-bold text-[var(--color-text)] mb-4">Send Announcement</h2>

          {noticeFeedback.text && (
            <div
              role={noticeFeedback.type === 'error' ? 'alert' : 'status'}
              className={`mb-4 p-3 rounded-[6px] border text-sm ${
                noticeFeedback.type === 'success'
                  ? 'bg-[#ECFDF5] dark:bg-[#132E24] border-[#A7F3D0] dark:border-[#065F46] text-[#065F46] dark:text-[#6EE7B7]'
                  : 'bg-[#FEF2F2] dark:bg-[#3A1E1E] border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5]'
              }`}
            >
              {noticeFeedback.text}
            </div>
          )}

          <div
            className="grid grid-cols-2 gap-1.5 p-1 mb-4 rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)]"
            role="tablist"
            aria-label="Announcement audience"
          >
            <button
              type="button"
              role="tab"
              aria-selected={notificationTab === 'teacher'}
              onClick={() => setNotificationTab('teacher')}
              className={`min-h-[40px] rounded-[5px] text-sm font-semibold transition-colors ${
                notificationTab === 'teacher'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              Teachers
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={notificationTab === 'student'}
              onClick={() => setNotificationTab('student')}
              className={`min-h-[40px] rounded-[5px] text-sm font-semibold transition-colors ${
                notificationTab === 'student'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              Students
            </button>
          </div>

          <form onSubmit={handleSendNotification} className="space-y-4">
            <div>
              <label htmlFor="notice-recipient" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Recipient
              </label>
              {notificationTab === 'teacher' ? (
                <select
                  id="notice-recipient"
                  className="w-full min-h-[44px] px-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                >
                  <option value="all-teachers">All Teachers</option>
                  <option value="teacher">Specific Teacher</option>
                </select>
              ) : (
                <select
                  id="notice-recipient"
                  className="w-full min-h-[44px] px-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                >
                  <option value="all-students">All Students</option>
                </select>
              )}
            </div>

            {notificationTab === 'teacher' && recipient === 'teacher' && (
              <div>
                <label htmlFor="notice-teacher" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                  Select Teacher
                </label>
                <select
                  id="notice-teacher"
                  className="w-full min-h-[44px] px-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base"
                  value={selectedTeacher}
                  onChange={(e) => setSelectedTeacher(e.target.value)}
                >
                  <option value="">Choose a teacher...</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.username} {t.subject ? `(${t.subject})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="notice-message" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Message
              </label>
              <textarea
                id="notice-message"
                className="w-full p-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base h-24 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                placeholder="Write a clear notice for staff or students..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="notice-file" className="block text-sm font-medium text-[var(--color-text)] mb-1">
                Attachment (optional, PDF or image)
              </label>
              <input
                id="notice-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="w-full px-3 py-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-text)] text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-[4px] file:border-0 file:bg-[#1E3A5F] file:text-white file:text-xs file:font-semibold"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="min-h-[44px] px-6 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {sending ? 'Sending...' : 'Send Announcement'}
            </button>
          </form>
        </section>

        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 flex flex-col">
          <h2 className="text-base font-bold text-[var(--color-text)] mb-4">Recent Activity</h2>
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 flex-1">
            {stats.recentAudit?.length > 0 ? (
              stats.recentAudit.map((entry) => (
                <div
                  key={entry._id}
                  className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 flex justify-between items-start gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="text-[var(--color-text)]">
                      <span className="font-semibold text-[#1E3A5F] dark:text-[#93C5FD]">{entry.action}</span>{' '}
                      <span>{entry.entityType}</span>
                    </p>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5 truncate">
                      by {entry.actor_username} ({entry.actor_role})
                    </p>
                  </div>
                  <span className="text-[11px] text-[var(--color-muted)] whitespace-nowrap tabular-nums">
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--color-muted)] py-12 text-center">
                No recent activity recorded yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DashboardHome;
