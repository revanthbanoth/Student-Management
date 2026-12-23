import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BsBell, BsFileEarmarkText, BsCheckCircleFill, BsEnvelope,
  BsTelephone, BsCalendarEvent, BsSun, BsMoon, BsBuilding,
  BsBoxArrowRight, BsHouse, BsCalendarCheck, BsBookHalf, BsCashStack
} from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { schoolContent } from '../content/schoolContent';
import { formatINR, formatCurrencyInText } from '../utils/formatCurrency';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'timetable', label: 'Timetable' },
  { id: 'homework', label: 'Homework' },
  { id: 'leaves', label: 'Leaves' },
  { id: 'fees', label: 'Fees' }
];

const AttendanceRing = ({ percentage = 0, good = true }) => {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Math.round(Number(percentage) || 0)));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
      <svg className="absolute inset-0 w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
        <circle cx="48" cy="48" r={radius} fill="none" stroke="var(--color-border)" strokeWidth="7" />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={good ? '#15803D' : '#A4432F'}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
        />
      </svg>
      <span className={`relative z-10 text-lg font-bold tabular-nums leading-none ${good ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#A4432F] dark:text-[#FCA5A5]'}`}>
        {clamped}%
      </span>
    </div>
  );
};

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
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
  const [marks, setMarks] = useState([]);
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
    }).catch(() => {});
    api.get(`/timetable/student/${studentId}`).then((tr) => setTimetable(tr.data)).catch(() => {});
    api.get('/settings').then((r) => setSettings(r.data)).catch(() => {});
    api.get(`/academic/attendance/${studentId}`).then((r) => setAttendance(r.data)).catch(() => {});
    api.get(`/academic/attendance/${studentId}/summary`).then((r) => setSummary(r.data)).catch(() => {});
    api.get(`/homework/student/${studentId}`).then((r) => setHomework(r.data)).catch(() => {});
    api.get(`/fee/student/${studentId}`).then((r) => setFees(r.data)).catch(() => {});
    api.get(`/academic/marks/${studentId}`).then((r) => setMarks(Array.isArray(r.data) ? r.data : [])).catch(() => {});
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
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] pb-20 md:pb-8 overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {settings?.logoUrl ? (
              <img src={settings.logoUrl} alt="School Logo" className="h-8 w-8 rounded-[6px] object-contain border border-[var(--color-border)] shrink-0" />
            ) : (
              <div className="w-8 h-8 rounded-[6px] bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
                <BsBuilding size={16} aria-hidden="true" />
              </div>
            )}
            <div className="truncate">
              <span className="block font-bold text-sm leading-tight truncate">{settings?.schoolName || schoolContent.shortName}</span>
              <span className="block text-[11px] text-[var(--color-muted)]">Student Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button type="button" onClick={() => navigate('/student/exams')} className="hidden sm:inline-flex items-center min-h-[40px] px-3 rounded-[6px] text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-paper)]">
              Exams
            </button>
            <button type="button" onClick={() => navigate('/student/marks')} className="hidden sm:inline-flex items-center min-h-[40px] px-3 rounded-[6px] text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-paper)]">
              Results
            </button>
            <button
              type="button"
              onClick={() => navigate('/student/notifications')}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-[6px] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-paper)]"
            >
              <BsBell size={16} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A4432F] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="w-10 h-10 rounded-[6px] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-paper)]"
            >
              {theme === 'dark' ? <BsSun size={16} aria-hidden="true" /> : <BsMoon size={16} aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-[6px] text-sm font-medium text-[#A4432F] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1E1E]"
            >
              <BsBoxArrowRight size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">
        {/* Profile strip with attendance ring */}
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] truncate">
              {student?.username || user?.username || 'Student'}
            </h1>
            <p className="text-sm text-[#1E3A5F] dark:text-[#93C5FD] font-medium mt-0.5">
              Class {student?.grade || '-'} – Section {student?.section || '-'} · Roll{' '}
              <span className="font-mono tabular-nums">{student?.roll || '-'}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-[var(--color-muted)]">
              {student?.email && <span className="inline-flex items-center gap-1"><BsEnvelope aria-hidden="true" /> {student.email}</span>}
              {student?.contact && <span className="inline-flex items-center gap-1 tabular-nums"><BsTelephone aria-hidden="true" /> {student.contact}</span>}
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-[4px] font-semibold text-[11px] ${
                  (student?.status || 'Active') === 'Active'
                    ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]'
                    : 'bg-[var(--color-paper)] text-[var(--color-muted)]'
                }`}
              >
                {student?.status || 'Active'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3">
            <AttendanceRing percentage={summary.overall.percentage} good={isGood} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">Attendance</p>
              <p className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5">
                {summary.overall.present}/{summary.overall.total} periods
              </p>
            </div>
          </div>
        </section>

        {feedback.text && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`p-3 rounded-[6px] border text-sm ${
              feedback.type === 'success'
                ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#065F46]'
                : 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#A4432F] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#7F1D1D]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Tabs (scrollable on mobile so Leaves & all tabs are reachable on every screen) */}
        <div className="flex overflow-x-auto flex-nowrap md:flex-wrap gap-1.5 border-b border-[var(--color-border)] pb-3" role="tablist" aria-label="Student portal sections">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 whitespace-nowrap min-h-[40px] px-4 rounded-[6px] text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (() => {
          const latestMark = marks[0] || null;
          const latestPct = latestMark && latestMark.max_score > 0
            ? Math.round((latestMark.score / latestMark.max_score) * 100)
            : 0;

          return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {/* Recent Attendance */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--color-text)] flex items-center gap-2">
                    <BsCheckCircleFill className="text-[#15803D]" aria-hidden="true" /> Recent Attendance
                  </h2>
                </div>
                <div className="flex-1 space-y-2">
                  {attendance.slice(0, 5).map((att) => {
                    const vals = Object.values(att.periods || {}).filter(Boolean);
                    const p = vals.filter((v) => v === 'Present').length;
                    const isFull = vals.length > 0 && p === vals.length;
                    const isAbsent = vals.length > 0 && p === 0;
                    return (
                      <div key={att._id} className="flex items-center justify-between text-sm border-b border-[var(--color-border)] pb-1.5 tabular-nums">
                        <span className="inline-flex items-center gap-2 text-[var(--color-muted)]">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              isFull ? 'bg-[#15803D]' : isAbsent ? 'bg-[#A4432F]' : 'bg-[#D98A16]'
                            }`}
                            aria-hidden="true"
                          />
                          {new Date(att.date).toLocaleDateString()}
                        </span>
                        <span className={`font-semibold ${isAbsent ? 'text-[#A4432F] dark:text-[#FCA5A5]' : 'text-[var(--color-text)]'}`}>
                          {p}/{vals.length}
                        </span>
                      </div>
                    );
                  })}
                  {attendance.length === 0 && (
                    <p className="text-sm text-[var(--color-muted)] py-6 text-center">
                      Your attendance history will appear here once marked.
                    </p>
                  )}
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('attendance')}
                    className="text-left text-xs font-semibold text-[#1E3A5F] dark:text-[#93C5FD] hover:underline"
                  >
                    View all attendance →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('leaves')}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-[5px] bg-[var(--color-paper)] border border-[var(--color-border)] text-[var(--color-text)] hover:border-[#1E3A5F]"
                  >
                    Request Leave
                  </button>
                </div>
              </div>

              {/* Results & Report Card */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <BsFileEarmarkText size={18} className="text-[#1E3A5F] dark:text-[#93C5FD] shrink-0" aria-hidden="true" />
                  <h2 className="text-sm font-bold text-[var(--color-text)]">Results & Report Card</h2>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  {latestMark ? (
                    <div className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3.5 space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                        Latest Result · {latestMark.exam_type}
                      </p>
                      <p className="text-base font-bold text-[var(--color-text)]">{latestMark.subject}</p>
                      <div className="flex items-baseline justify-between pt-1 tabular-nums">
                        <span className="text-sm text-[var(--color-muted)]">
                          {latestMark.score} / {latestMark.max_score}
                        </span>
                        <span className={`text-lg font-bold ${latestPct >= 40 ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#A4432F] dark:text-[#FCA5A5]'}`}>
                          {latestPct}%
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums">
                        {marks.length} result{marks.length === 1 ? '' : 's'} recorded in total
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--color-muted)] py-6 text-center">
                      No exam results posted yet. Check back after your next test.
                    </p>
                  )}
                </div>
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => navigate('/student/marks')} className="min-h-[42px] flex-1 bg-[#1E3A5F] hover:bg-[#162C49] text-white px-4 rounded-[6px] font-semibold text-sm">
                    View results
                  </button>
                  <button type="button" onClick={() => navigate('/student/exams')} className="min-h-[42px] flex-1 bg-[var(--color-paper)] border border-[var(--color-border)] text-[var(--color-text)] px-4 rounded-[6px] font-semibold text-sm">
                    Exams
                  </button>
                </div>
              </div>

              {/* Latest Notices */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 flex flex-col gap-3">
                <h2 className="text-sm font-bold text-[var(--color-text)]">Latest Notices</h2>
                <div className="flex-1 space-y-2">
                  {notifications.slice(0, 4).map((n) => (
                    <div key={n._id} className="text-xs border-b border-[var(--color-border)] pb-2">
                      <p className={n.isRead ? 'text-[var(--color-muted)]' : 'font-semibold text-[var(--color-text)]'}>
                        {formatCurrencyInText(n.message)}
                      </p>
                      <span className="text-[var(--color-muted)] tabular-nums">{new Date(n.date).toLocaleDateString()}</span>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <p className="text-sm text-[var(--color-muted)] py-6 text-center">
                      You’re all caught up — no notices right now.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/student/notifications')}
                  className="mt-auto text-left text-xs font-semibold text-[#1E3A5F] dark:text-[#93C5FD] hover:underline pt-1"
                >
                  View all notices →
                </button>
              </div>
            </div>
          );
        })()}

        {/* Attendance */}
        {activeTab === 'attendance' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 space-y-3">
              <h2 className="text-base font-bold text-[var(--color-text)]">By Subject / Period</h2>
              {summary.bySubject.map((s) => (
                <div key={s.subject} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 flex justify-between items-center text-sm">
                  <span className="text-[var(--color-text)]">{s.subject}</span>
                  <span className={`font-semibold tabular-nums ${s.percentage >= 75 ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#A4432F] dark:text-[#FCA5A5]'}`}>
                    {s.percentage}% ({s.present}/{s.total})
                  </span>
                </div>
              ))}
              {summary.bySubject.length === 0 && <p className="text-sm text-[var(--color-muted)]">No attendance data yet.</p>}
            </div>
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 space-y-3">
              <h2 className="text-base font-bold text-[var(--color-text)]">By Month</h2>
              {summary.byMonth.map((m) => (
                <div key={m.month} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 flex justify-between items-center text-sm">
                  <span className="text-[var(--color-text)]">{m.month}</span>
                  <span className={`font-semibold tabular-nums ${m.percentage >= 75 ? 'text-[#15803D] dark:text-[#6EE7B7]' : 'text-[#A4432F] dark:text-[#FCA5A5]'}`}>
                    {m.percentage}% ({m.present}/{m.total})
                  </span>
                </div>
              ))}
              {summary.byMonth.length === 0 && <p className="text-sm text-[var(--color-muted)]">No monthly data yet.</p>}
            </div>
          </div>
        )}

        {/* Timetable */}
        {activeTab === 'timetable' && (
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
                <tr>
                  <th className="p-4 font-semibold">Day</th>
                  <th className="p-4 font-semibold">Period</th>
                  <th className="p-4 font-semibold">Time</th>
                  <th className="p-4 font-semibold">Subject</th>
                  <th className="p-4 font-semibold">Teacher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {timetable.map((t) => (
                  <tr key={t._id}>
                    <td className="p-4 font-semibold text-[var(--color-text)]">{t.dayOfWeek}</td>
                    <td className="p-4 tabular-nums text-[var(--color-text)]">P{t.period}</td>
                    <td className="p-4 text-[var(--color-muted)] tabular-nums whitespace-nowrap">{t.startTime} – {t.endTime}</td>
                    <td className="p-4 font-medium text-[#1E3A5F] dark:text-[#93C5FD]">{t.subject_id?.name || '-'}</td>
                    <td className="p-4 text-[var(--color-muted)]">{t.teacher_id?.username || '-'}</td>
                  </tr>
                ))}
                {timetable.length === 0 && (
                  <tr><td colSpan="5" className="p-8 text-center text-[var(--color-muted)]">No timetable available yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Homework */}
        {activeTab === 'homework' && (
          <div className="space-y-3">
            {homework.map((hw) => (
              <div key={hw._id} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-[var(--color-text)]">
                      {hw.title} {hw.subject && <span className="text-xs font-medium text-[#1E3A5F] dark:text-[#93C5FD]">({hw.subject})</span>}
                    </h3>
                    <p className="text-sm text-[var(--color-muted)] mt-1">{hw.description}</p>
                  </div>
                  <span className="text-xs font-medium text-[#C98A1B] tabular-nums whitespace-nowrap">
                    Due: {new Date(hw.dueDate).toLocaleDateString()}
                  </span>
                </div>
                {hw.attachmentUrl && (
                  <a href={hw.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs font-semibold text-[#1E3A5F] dark:text-[#93C5FD] hover:underline">
                    View Attachment
                  </a>
                )}
              </div>
            ))}
            {homework.length === 0 && (
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-8 text-center text-sm text-[var(--color-muted)]">
                No homework assigned yet.
              </div>
            )}
          </div>
        )}

        {/* Fees */}
        {activeTab === 'fees' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[var(--color-surface)] p-4 rounded-[8px] border border-[var(--color-border)]">
                <p className="text-xs font-medium text-[var(--color-muted)]">Total Due</p>
                <p className="text-2xl font-bold tabular-nums text-[var(--color-text)] mt-1">{formatINR(fees?.summary?.totalDue)}</p>
              </div>
              <div className="bg-[#ECFDF5] dark:bg-[#132E24] p-4 rounded-[6px] border border-[#A7F3D0] dark:border-[#065F46]">
                <p className="text-xs font-medium text-[#15803D] dark:text-[#6EE7B7]">Total Paid</p>
                <p className="text-2xl font-bold tabular-nums text-[#15803D] dark:text-[#6EE7B7] mt-1">{formatINR(fees?.summary?.totalPaid)}</p>
              </div>
              <div className="bg-[#FFFBEB] dark:bg-[#3A2E14] p-4 rounded-[6px] border border-[#FCD34D] dark:border-[#92400E]">
                <p className="text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">Balance</p>
                <p className="text-2xl font-bold tabular-nums text-[#92400E] dark:text-[#FCD34D] mt-1">{formatINR(fees?.summary?.balance)}</p>
              </div>
            </div>

            {/* How to Pay Fees guide */}
            <div className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[8px] p-4 sm:p-5 space-y-1.5">
              <h2 className="text-sm font-bold text-[var(--color-text)]">How to Pay Fees</h2>
              <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                Fee payments are collected at the <strong>School Admin Office</strong> via <strong>Cash, UPI, Bank Transfer, or Cheque</strong>.
                Once the office records your payment, your balance updates and the downloadable PDF receipt appears in the table below.
              </p>
              <p className="text-xs text-[var(--color-muted)] pt-1">
                Office hours: {schoolContent.officeHours} · Phone: {schoolContent.phone}
                {schoolContent.email ? ` · Email: ${schoolContent.email}` : ''}
              </p>
            </div>

            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] text-xs uppercase border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-4 font-semibold">Receipt</th>
                    <th className="p-4 font-semibold">Fee</th>
                    <th className="p-4 font-semibold">Amount</th>
                    <th className="p-4 font-semibold">Method</th>
                    <th className="p-4 font-semibold">Date</th>
                    <th className="p-4 font-semibold">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {(fees?.payments || []).map((p) => (
                    <tr key={p._id}>
                      <td className="p-4 font-mono text-[#1E3A5F] dark:text-[#93C5FD]">{p.receiptNumber}</td>
                      <td className="p-4 text-[var(--color-text)]">{p.feeStructure_id?.name || '-'}</td>
                      <td className="p-4 font-semibold tabular-nums text-[var(--color-text)]">{formatINR(p.amountPaid)}</td>
                      <td className="p-4 text-[var(--color-muted)]">{p.method}</td>
                      <td className="p-4 text-[var(--color-muted)] tabular-nums">{new Date(p.paymentDate).toLocaleDateString()}</td>
                      <td className="p-4">
                        <button type="button" onClick={() => downloadReceipt(p._id, p.receiptNumber)} className="text-[#1E3A5F] dark:text-[#93C5FD] hover:underline text-xs font-semibold">
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(fees?.payments || []).length === 0 && (
                    <tr><td colSpan="6" className="p-8 text-center text-[var(--color-muted)]">No payments recorded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Leaves */}
        {activeTab === 'leaves' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <form onSubmit={handleLeaveSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 space-y-4">
              <h2 className="text-base font-bold text-[var(--color-text)]">Request Leave</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="lv-from" className="block text-xs font-medium text-[var(--color-muted)] mb-1">From</label>
                  <input id="lv-from" type="date" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} required />
                </div>
                <div>
                  <label htmlFor="lv-to" className="block text-xs font-medium text-[var(--color-muted)] mb-1">To</label>
                  <input id="lv-to" type="date" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} required />
                </div>
              </div>
              <div>
                <label htmlFor="lv-reason" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Reason</label>
                <textarea id="lv-reason" className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] p-3 text-base text-[var(--color-text)] h-24" placeholder="Briefly explain the reason for leave..." value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} required />
              </div>
              <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-6 rounded-[6px] font-semibold text-sm">
                Submit Request
              </button>
            </form>

            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 space-y-3">
              <h2 className="text-base font-bold text-[var(--color-text)]">My Leave Requests</h2>
              {leaves.map((lv) => (
                <div key={lv._id} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 text-sm space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-[var(--color-text)] tabular-nums">
                      {new Date(lv.fromDate).toLocaleDateString()} – {new Date(lv.toDate).toLocaleDateString()}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-[4px] font-medium ${
                      lv.status === 'Approved'
                        ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]'
                        : lv.status === 'Rejected'
                          ? 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#A4432F] dark:text-[#FCA5A5]'
                          : 'bg-[#FFFBEB] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D]'
                    }`}>{lv.status}</span>
                  </div>
                  <p className="text-[var(--color-muted)]">{lv.reason}</p>
                  {lv.reviewNote && <p className="text-xs text-[#1E3A5F] dark:text-[#93C5FD]">Note: {lv.reviewNote}</p>}
                </div>
              ))}
              {leaves.length === 0 && <p className="text-sm text-[var(--color-muted)]">No leave requests submitted yet.</p>}
            </div>
          </div>
        )}
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[var(--color-surface)] border-t border-[var(--color-border)] grid grid-cols-5"
      >
        {[
          { id: 'overview', label: 'Home', Icon: BsHouse },
          { id: 'attendance', label: 'Attend.', Icon: BsCalendarCheck },
          { id: 'timetable', label: 'Schedule', Icon: BsCalendarEvent },
          { id: 'homework', label: 'Work', Icon: BsBookHalf },
          { id: 'fees', label: 'Fees', Icon: BsCashStack }
        ].map(({ id, label, Icon }) => (
          <button
            type="button"
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeTab === id ? 'text-[#1E3A5F] dark:text-[#93C5FD]' : 'text-[var(--color-muted)]'
            }`}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default StudentDashboard;
