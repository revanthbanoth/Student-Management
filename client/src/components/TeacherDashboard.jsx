import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BsBell, BsCheckCircleFill, BsCalendarCheck, BsBookHalf,
  BsEnvelope, BsTelephone, BsClockHistory, BsSun, BsMoon,
  BsBuilding, BsBoxArrowRight, BsMegaphone, BsCalendarWeek
} from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { schoolContent } from '../content/schoolContent';

const TABS = [
  { id: 'attendance', label: 'Attendance', needsClass: true },
  { id: 'performance', label: 'Performance', needsClass: true },
  { id: 'homework', label: 'Homework', needsClass: true },
  { id: 'leaves', label: 'Leaves', needsClass: true },
  { id: 'notice', label: 'Class Notice', needsClass: true },
  { id: 'timetable', label: 'Timetable', needsClass: false }
];

const inputCls =
  'min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] px-3 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const teacherId = user?.id;

  const [teacher, setTeacher] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [activeTab, setActiveTab] = useState('attendance');
  const [students, setStudents] = useState([]);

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
  const [classTimetable, setClassTimetable] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [ttForm, setTtForm] = useState({
    dayOfWeek: 'Monday',
    period: 1,
    subject_id: '',
    startTime: '09:00',
    endTime: '09:45'
  });
  const [publishingTt, setPublishingTt] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!teacherId) return;
    api.get(`/teacher/teacher/${teacherId}`).then((r) => setTeacher(r.data)).catch(() => {});
    api.get(`/class/class/teacher/${teacherId}`).then((r) => setClasses(r.data)).catch(() => {});
    api.get(`/timetable/teacher/${teacherId}`).then((r) => setTimetable(r.data)).catch(() => {});
    api.get('/subject').then((r) => setSubjects(Array.isArray(r.data) ? r.data : [])).catch(() => {});
    api.get(`/notification/user/teacher/${teacherId}`).then((r) => setNotifications(r.data)).catch(() => {});
  }, [teacherId]);

  const loadClassTimetable = useCallback(async () => {
    if (!selectedClass) {
      setClassTimetable([]);
      return;
    }
    try {
      const res = await api.get(`/timetable/class/${selectedClass._id}`);
      setClassTimetable(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, [selectedClass]);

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
  useEffect(() => { if (activeTab === 'timetable') loadClassTimetable(); }, [activeTab, loadClassTimetable]);

  const handleSaveTimetableEntry = async (e) => {
    e.preventDefault();
    if (!selectedClass) {
      setFeedback({ type: 'error', text: 'Please select a class first.' });
      return;
    }
    if (!ttForm.subject_id) {
      setFeedback({ type: 'error', text: 'Please select a subject.' });
      return;
    }
    try {
      await api.post('/timetable', {
        class_id: selectedClass._id,
        teacher_id: teacherId,
        subject_id: ttForm.subject_id,
        dayOfWeek: ttForm.dayOfWeek,
        period: Number(ttForm.period),
        startTime: ttForm.startTime,
        endTime: ttForm.endTime
      });
      setFeedback({ type: 'success', text: `Saved ${ttForm.dayOfWeek} Period ${ttForm.period} for ${selectedClass.name}-${selectedClass.section}.` });
      loadClassTimetable();
      api.get(`/timetable/teacher/${teacherId}`).then((r) => setTimetable(r.data)).catch(() => {});
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to save timetable period.' });
    }
  };

  const handleDeleteTimetableEntry = async (entryId) => {
    try {
      await api.delete(`/timetable/${entryId}`);
      setFeedback({ type: 'success', text: 'Timetable entry removed.' });
      loadClassTimetable();
      api.get(`/timetable/teacher/${teacherId}`).then((r) => setTimetable(r.data)).catch(() => {});
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to delete entry.' });
    }
  };

  const handlePublishTimetable = async () => {
    if (!selectedClass) return;
    setPublishingTt(true);
    try {
      const res = await api.post(`/timetable/class/${selectedClass._id}/publish`);
      setFeedback({ type: 'success', text: res.data?.message || 'Timetable sent to students.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to send timetable.' });
    } finally {
      setPublishingTt(false);
    }
  };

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

  const handleBulkMarkPeriod = async (period, status) => {
    if (!selectedClass || students.length === 0 || !status) return;
    const records = students.map((s) => ({ student_id: s._id, period, status }));
    try {
      await api.post('/academic/attendance/bulk', {
        class_id: selectedClass._id,
        date: attendanceDate,
        records
      });
      setFeedback({
        type: 'success',
        text: `Marked all ${status.toLowerCase()} for Period ${period}.`
      });
      loadAttendance();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to bulk mark attendance.' });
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
      setFeedback({
        type: 'success',
        text: period ? `Marked all present for Period ${period}.` : 'Marked all present for all 6 periods.'
      });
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
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] pb-20 md:pb-8 overflow-x-hidden">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-[6px] bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
              <BsBuilding size={16} aria-hidden="true" />
            </div>
            <div className="truncate">
              <span className="block font-bold text-sm leading-tight truncate">{schoolContent.shortName}</span>
              <span className="block text-[11px] text-[var(--color-muted)]">Teacher Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => navigate('/teacher/exams')}
              className="hidden sm:inline-flex items-center min-h-[40px] px-3 rounded-[6px] text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-paper)]"
            >
              Exams
            </button>
            <button
              type="button"
              onClick={() => navigate('/teacher/notifications')}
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
        {/* Small profile strip */}
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text)] truncate">
              {teacher?.username || user?.username || 'Teacher'}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-[var(--color-muted)]">
              {teacher?.subject && <span className="font-semibold text-[#1E3A5F] dark:text-[#93C5FD]">{teacher.subject}</span>}
              {teacher?.email && <span className="inline-flex items-center gap-1"><BsEnvelope aria-hidden="true" /> {teacher.email}</span>}
              {teacher?.contact && <span className="inline-flex items-center gap-1 tabular-nums"><BsTelephone aria-hidden="true" /> {teacher.contact}</span>}
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <span className="block text-[11px] uppercase tracking-wider text-[var(--color-muted)] font-medium">Assigned Classes</span>
            <span className="text-2xl font-bold tabular-nums text-[var(--color-text)]">{classes.length}</span>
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

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Class selector sidebar */}
          <aside className="md:col-span-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-4 space-y-2.5 h-fit">
            <h2 className="text-sm font-bold text-[var(--color-text)] flex items-center gap-2">
              <BsBookHalf className="text-[#1E3A5F] dark:text-[#93C5FD]" aria-hidden="true" /> My Classes
            </h2>
            {classes.map((cls) => {
              const isSelected = selectedClass?._id === cls._id;
              return (
                <button
                  type="button"
                  key={cls._id}
                  onClick={() => handleClassSelect(cls)}
                  className={`w-full text-left p-3 rounded-[6px] border min-h-[56px] transition-colors ${
                    isSelected
                      ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                      : 'bg-[var(--color-paper)] border-[var(--color-border)] text-[var(--color-text)] hover:border-[#1E3A5F]'
                  }`}
                >
                  <span className="block font-semibold text-sm">{cls.name}</span>
                  <span className={`block text-xs mt-0.5 ${isSelected ? 'text-white/80' : 'text-[var(--color-muted)]'}`}>
                    Section {cls.section}
                  </span>
                </button>
              );
            })}
            {classes.length === 0 && (
              <p className="text-sm text-[var(--color-muted)] leading-relaxed py-2">
                Please ask the school office to assign your classes.
              </p>
            )}
          </aside>

          {/* Main workspace */}
          <section className="md:col-span-9 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-4 sm:p-6 space-y-5">
            {/* Tabs (disabled until a class is chosen, except Timetable) */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--color-border)] pb-3" role="tablist" aria-label="Teacher tools">
              {TABS.map((tab) => {
                const disabled = tab.needsClass && !selectedClass;
                const active = activeTab === tab.id;
                return (
                  <button
                    type="button"
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    disabled={disabled}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[40px] px-3.5 rounded-[6px] text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-[#1E3A5F] text-white'
                        : 'bg-[var(--color-paper)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              {selectedClass && (
                <button
                  type="button"
                  onClick={() => navigate(`/teacher/class/${selectedClass._id}/marks`)}
                  className="sm:ml-auto min-h-[40px] px-4 rounded-[6px] text-sm font-semibold bg-[#C98A1B] hover:bg-[#B07714] text-white transition-colors"
                >
                  Enter Marks
                </button>
              )}
            </div>

            {activeTab === 'timetable' ? (
              <div className="space-y-5">
                {selectedClass ? (
                  <>
                    <form onSubmit={handleSaveTimetableEntry} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
                      <div>
                        <label htmlFor="tt-day" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Day</label>
                        <select id="tt-day" className={`${inputCls} w-full`} value={ttForm.dayOfWeek} onChange={(e) => setTtForm({ ...ttForm, dayOfWeek: e.target.value })}>
                          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="tt-period" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Period</label>
                        <select id="tt-period" className={`${inputCls} w-full`} value={ttForm.period} onChange={(e) => setTtForm({ ...ttForm, period: Number(e.target.value) })}>
                          {[1, 2, 3, 4, 5, 6].map((p) => (
                            <option key={p} value={p}>Period {p}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="tt-subject" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Subject</label>
                        <select id="tt-subject" className={`${inputCls} w-full`} value={ttForm.subject_id} onChange={(e) => setTtForm({ ...ttForm, subject_id: e.target.value })} required>
                          <option value="">Select Subject</option>
                          {subjects.map((s) => (
                            <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="tt-start" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Start</label>
                        <input id="tt-start" type="time" className={`${inputCls} w-full`} value={ttForm.startTime} onChange={(e) => setTtForm({ ...ttForm, startTime: e.target.value })} required />
                      </div>
                      <div>
                        <label htmlFor="tt-end" className="block text-xs font-medium text-[var(--color-muted)] mb-1">End</label>
                        <input id="tt-end" type="time" className={`${inputCls} w-full`} value={ttForm.endTime} onChange={(e) => setTtForm({ ...ttForm, endTime: e.target.value })} required />
                      </div>
                      <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-4 rounded-[6px] font-semibold text-sm">
                        Save Period
                      </button>
                    </form>

                    {subjects.length === 0 && (
                      <p className="text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FCD34D] rounded-[6px] p-3">
                        No subjects found yet. Ask the school office to add subjects under Admin → Subjects.
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-[var(--color-text)]">
                        Timetable for {selectedClass.name} – {selectedClass.section}
                      </h3>
                      <button
                        type="button"
                        disabled={publishingTt || classTimetable.length === 0}
                        onClick={handlePublishTimetable}
                        className="min-h-[40px] px-4 rounded-[6px] bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2"
                      >
                        <BsCheckCircleFill aria-hidden="true" />
                        {publishingTt ? 'Sending...' : 'Send Timetable to Students'}
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-[var(--color-muted)] bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3">
                    Select a class on the left to create, edit, and send its timetable to students.
                  </p>
                )}

                <div className="overflow-x-auto border border-[var(--color-border)] rounded-[6px]">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
                      <tr>
                        <th className="p-3 font-semibold">Day</th>
                        <th className="p-3 font-semibold">Period</th>
                        <th className="p-3 font-semibold">Time</th>
                        <th className="p-3 font-semibold">Class</th>
                        <th className="p-3 font-semibold">Subject</th>
                        {selectedClass && <th className="p-3 font-semibold">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {(selectedClass ? classTimetable : timetable).map((t) => (
                        <tr key={t._id}>
                          <td className="p-3 font-semibold text-[var(--color-text)]">{t.dayOfWeek}</td>
                          <td className="p-3 tabular-nums text-[var(--color-text)]">P{t.period}</td>
                          <td className="p-3 text-[var(--color-muted)] tabular-nums whitespace-nowrap">{t.startTime} – {t.endTime}</td>
                          <td className="p-3 text-[var(--color-text)]">{t.class_id ? `${t.class_id.name}-${t.class_id.section}` : (selectedClass ? `${selectedClass.name}-${selectedClass.section}` : '-')}</td>
                          <td className="p-3 font-medium text-[#1E3A5F] dark:text-[#93C5FD]">{t.subject_id?.name || '-'}</td>
                          {selectedClass && (
                            <td className="p-3">
                              <button
                                type="button"
                                onClick={() => handleDeleteTimetableEntry(t._id)}
                                className="text-xs font-medium text-[#A4432F] dark:text-[#FCA5A5] hover:underline"
                              >
                                Remove
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                      {(selectedClass ? classTimetable : timetable).length === 0 && (
                        <tr><td colSpan={selectedClass ? 6 : 5} className="p-8 text-center text-[var(--color-muted)]">No timetable entries yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : !selectedClass ? (
              <div className="text-center py-14 px-4">
                <p className="text-base font-semibold text-[var(--color-text)]">
                  {classes.length === 0
                    ? 'Please ask the school office to assign your classes.'
                    : 'Choose a class from the list to begin.'}
                </p>
                {classes.length > 0 && (
                  <p className="text-sm text-[var(--color-muted)] mt-1">
                    Attendance, marks, homework, leave requests, and class notices will unlock once a class is selected.
                  </p>
                )}
              </div>
            ) : activeTab === 'attendance' ? (() => {
              let presentCount = 0;
              let absentCount = 0;
              let unmarkedCount = 0;
              students.forEach((s) => {
                [1, 2, 3, 4, 5, 6].forEach((p) => {
                  const v = attendanceStatus[`${s._id}-${p}`];
                  if (v === 'Present') presentCount++;
                  else if (v === 'Absent') absentCount++;
                  else unmarkedCount++;
                });
              });

              return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="sr-only" htmlFor="att-date">Attendance date</label>
                  <input id="att-date" type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} className={inputCls} />
                  <button
                    type="button"
                    onClick={() => handleMarkAllPresent(null)}
                    className="min-h-[44px] bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold px-4 rounded-[6px]"
                  >
                    Mark All Present (P1–P6)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHistory((v) => !v)}
                    className="sm:ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] dark:text-[#93C5FD] hover:underline min-h-[40px]"
                  >
                    <BsClockHistory aria-hidden="true" /> {showHistory ? 'Hide' : 'Show'} Edit History ({attendanceHistory.length})
                  </button>
                </div>

                {/* Live attendance summary count */}
                <div
                  className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-medium bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] px-3.5 py-2 tabular-nums"
                  aria-live="polite"
                >
                  <span className="inline-flex items-center gap-1.5 text-[#15803D] dark:text-[#6EE7B7]">
                    <span className="w-2 h-2 rounded-full bg-[#15803D]" aria-hidden="true" />
                    Present <strong>{presentCount}</strong>
                  </span>
                  <span className="text-[var(--color-border)]" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 text-[#A4432F] dark:text-[#FCA5A5]">
                    <span className="w-2 h-2 rounded-full bg-[#A4432F]" aria-hidden="true" />
                    Absent <strong>{absentCount}</strong>
                  </span>
                  <span className="text-[var(--color-border)]" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--color-muted)]">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-muted)]/60" aria-hidden="true" />
                    Unmarked <strong>{unmarkedCount}</strong>
                  </span>
                </div>

                {/* Desktop & Tablet compact table with sticky header and sticky Student Name column */}
                <div className="hidden md:block overflow-auto max-h-[520px] rounded-[6px] border border-[var(--color-border)]">
                  <table className="w-full text-left text-sm border-separate border-spacing-0">
                    <thead className="sticky top-0 z-20 bg-[var(--color-paper)] text-[var(--color-muted)] text-xs uppercase">
                      <tr>
                        <th className="sticky left-0 z-30 bg-[var(--color-paper)] border-b border-r border-[var(--color-border)] px-3 py-2.5 font-semibold whitespace-nowrap">
                          Roll
                        </th>
                        <th className="sticky left-[64px] z-30 bg-[var(--color-paper)] border-b border-r border-[var(--color-border)] px-3 py-2.5 font-semibold whitespace-nowrap min-w-[140px]">
                          Student
                        </th>
                        {[1, 2, 3, 4, 5, 6].map((p) => (
                          <th key={p} className="border-b border-[var(--color-border)] px-2 py-2 text-center font-semibold min-w-[92px]">
                            <div className="mb-1">P{p}</div>
                            <select
                              aria-label={`Mark all for period ${p}`}
                              value=""
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val) handleBulkMarkPeriod(p, val);
                              }}
                              className="text-[11px] font-medium normal-case rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] px-1.5 py-0.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                            >
                              <option value="">Mark all…</option>
                              <option value="Present">Present</option>
                              <option value="Absent">Absent</option>
                            </select>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-[var(--color-surface)]">
                      {students.map((student) => (
                        <tr key={student._id} className="hover:bg-[var(--color-paper)]/50">
                          <td className="sticky left-0 z-10 bg-[var(--color-surface)] border-b border-r border-[var(--color-border)] px-3 py-2 font-mono text-xs text-[var(--color-muted)] tabular-nums w-[64px]">
                            {student.roll}
                          </td>
                          <td className="sticky left-[64px] z-10 bg-[var(--color-surface)] border-b border-r border-[var(--color-border)] px-3 py-2 font-semibold text-[var(--color-text)] whitespace-nowrap">
                            {student.username}
                          </td>
                          {[1, 2, 3, 4, 5, 6].map((p) => {
                            const val = attendanceStatus[`${student._id}-${p}`];
                            return (
                              <td key={p} className="border-b border-[var(--color-border)] px-2 py-1.5 text-center">
                                <div
                                  className="inline-flex rounded-[5px] border border-[var(--color-border)] overflow-hidden bg-[var(--color-paper)]"
                                  role="group"
                                  aria-label={`${student.username} period ${p}`}
                                >
                                  <button
                                    type="button"
                                    aria-pressed={val === 'Present'}
                                    aria-label={`${student.username} period ${p} present`}
                                    onClick={() => handleAttendanceChange(student._id, p, 'Present')}
                                    className={`w-8 h-7 text-[11px] font-bold transition-colors ${
                                      val === 'Present'
                                        ? 'bg-[#15803D] text-white'
                                        : 'text-[var(--color-muted)] hover:bg-[#ECFDF5] hover:text-[#15803D]'
                                    }`}
                                  >
                                    P
                                  </button>
                                  <button
                                    type="button"
                                    aria-pressed={val === 'Absent'}
                                    aria-label={`${student.username} period ${p} absent`}
                                    onClick={() => handleAttendanceChange(student._id, p, 'Absent')}
                                    className={`w-8 h-7 text-[11px] font-bold border-l border-[var(--color-border)] transition-colors ${
                                      val === 'Absent'
                                        ? 'bg-[#A4432F] text-white'
                                        : 'text-[var(--color-muted)] hover:bg-[#FEF2F2] hover:text-[#A4432F]'
                                    }`}
                                  >
                                    A
                                  </button>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                      {students.length === 0 && (
                        <tr>
                          <td colSpan="8" className="p-8 text-center text-[var(--color-muted)]">
                            No students found in this section.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards: one student per card with 6 large (>=44px) period controls */}
                <div className="md:hidden space-y-3">
                  {students.map((student) => (
                    <div
                      key={student._id}
                      className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[8px] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[var(--color-text)] truncate">{student.username}</span>
                        <span className="text-xs font-mono text-[var(--color-muted)] tabular-nums shrink-0">Roll {student.roll}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3, 4, 5, 6].map((p) => {
                          const val = attendanceStatus[`${student._id}-${p}`];
                          const nextStatus = val === 'Present' ? 'Absent' : 'Present';
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => handleAttendanceChange(student._id, p, nextStatus)}
                              aria-label={`${student.username} period ${p}: ${val || 'Unmarked'}. Tap to mark ${nextStatus}.`}
                              className={`min-h-[44px] rounded-[6px] border text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
                                val === 'Present'
                                  ? 'bg-[#15803D] border-[#15803D] text-white'
                                  : val === 'Absent'
                                    ? 'bg-[#A4432F] border-[#A4432F] text-white'
                                    : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-muted)]'
                              }`}
                            >
                              <span>P{p}:</span>
                              <span>{val === 'Present' ? 'P' : val === 'Absent' ? 'A' : '—'}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {students.length === 0 && (
                    <p className="p-6 text-center text-sm text-[var(--color-muted)] bg-[var(--color-paper)] rounded-[6px] border border-[var(--color-border)]">
                      No students found in this section.
                    </p>
                  )}
                </div>

                {showHistory && (
                  <div className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-4 space-y-2 max-h-56 overflow-y-auto text-xs">
                    {attendanceHistory.length === 0 ? (
                      <p className="text-[var(--color-muted)]">No edits recorded for this date.</p>
                    ) : (
                      attendanceHistory.map((h, i) => (
                        <div key={i} className="flex flex-wrap justify-between gap-2 text-[var(--color-text)] border-b border-[var(--color-border)] pb-1.5">
                          <span>P{h.period}: {h.previousStatus || 'unset'} → <strong>{h.newStatus}</strong> ({h.changedBy})</span>
                          <span className="text-[var(--color-muted)] tabular-nums">{new Date(h.changedAt).toLocaleString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
              );
            })() : activeTab === 'performance' ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <label htmlFor="low-att-threshold" className="text-sm font-medium text-[var(--color-text)]">
                    Low attendance threshold (%):
                  </label>
                  <input
                    id="low-att-threshold"
                    type="number"
                    min="1"
                    max="100"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value) || 75)}
                    className={`${inputCls} w-24 tabular-nums`}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#A4432F] dark:text-[#FCA5A5] mb-2">
                    Low Attendance Students (below {threshold}%)
                  </h3>
                  {analytics?.lowAttendance?.length > 0 ? (
                    <ul className="space-y-2 text-sm">
                      {analytics.lowAttendance.map((s) => (
                        <li key={s._id} className="bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] rounded-[6px] p-3 flex justify-between gap-2">
                          <span className="font-medium text-[var(--color-text)]">{s.username} ({s.roll})</span>
                          <span className="font-bold tabular-nums text-[#A4432F] dark:text-[#FCA5A5]">{s.percentage}% ({s.present}/{s.total})</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[var(--color-muted)]">No students below {threshold}%.</p>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-text)] mb-2">Subject Averages</h3>
                  {analytics?.subjectPerformance?.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {analytics.subjectPerformance.map((p, i) => (
                        <div key={i} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-4">
                          <p className="font-semibold text-[var(--color-text)]">
                            {p.subject} <span className="text-xs text-[var(--color-muted)] font-normal">({p.exam_type})</span>
                          </p>
                          <p className="text-2xl font-bold tabular-nums text-[#1E3A5F] dark:text-[#93C5FD] mt-1">{p.averagePercent}%</p>
                          <p className="text-xs text-[var(--color-muted)]">{p.studentsGraded} student(s) graded</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--color-muted)]">No marks recorded yet for this class.</p>
                  )}
                </div>
              </div>
            ) : activeTab === 'homework' ? (
              <div className="space-y-5">
                <form onSubmit={handleCreateHomework} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input className={inputCls} placeholder="Title *" value={hwForm.title} onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })} required />
                  <input className={inputCls} placeholder="Subject" value={hwForm.subject} onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} />
                  <input type="date" aria-label="Due date" className={inputCls} value={hwForm.dueDate} onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })} required />
                  <input type="file" aria-label="Attachment" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setHwFile(e.target.files?.[0] || null)} className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 py-2 text-xs text-[var(--color-text)]" />
                  <textarea className="md:col-span-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] p-3 text-base text-[var(--color-text)] min-h-[84px]" placeholder="Instructions..." value={hwForm.description} onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })} />
                  <button type="submit" className="md:col-span-2 min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white rounded-[6px] font-semibold text-sm">Post Homework</button>
                </form>

                <div className="space-y-3">
                  {homeworkList.map((hw) => (
                    <div key={hw._id} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-4 flex justify-between items-start gap-4">
                      <div>
                        <p className="font-semibold text-[var(--color-text)]">
                          {hw.title} {hw.subject && <span className="text-xs text-[#1E3A5F] dark:text-[#93C5FD]">({hw.subject})</span>}
                        </p>
                        <p className="text-sm text-[var(--color-muted)] mt-1">{hw.description}</p>
                        <p className="text-xs text-[var(--color-muted)] mt-1 tabular-nums">Due: {new Date(hw.dueDate).toLocaleDateString()}</p>
                      </div>
                      <button type="button" onClick={() => handleDeleteHomework(hw._id)} className="text-xs font-medium text-[#A4432F] dark:text-[#FCA5A5] hover:underline shrink-0">Delete</button>
                    </div>
                  ))}
                  {homeworkList.length === 0 && (
                    <p className="text-sm text-[var(--color-muted)]">No homework posted for this class yet.</p>
                  )}
                </div>
              </div>
            ) : activeTab === 'leaves' ? (
              <div className="space-y-3">
                {leaveRequests.map((lv) => (
                  <div key={lv._id} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-4 flex flex-wrap justify-between items-start gap-4">
                    <div>
                      <p className="font-semibold text-[var(--color-text)]">{lv.student_id?.username || 'Student'} ({lv.student_id?.roll || '-'})</p>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums">{new Date(lv.fromDate).toLocaleDateString()} – {new Date(lv.toDate).toLocaleDateString()}</p>
                      <p className="text-sm text-[var(--color-text)] mt-1">{lv.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {lv.status === 'Pending' ? (
                        <>
                          <button type="button" onClick={() => handleReviewLeave(lv._id, 'Approved')} className="min-h-[38px] bg-[#15803D] hover:bg-[#166534] text-white px-3.5 rounded-[6px] text-xs font-semibold">Approve</button>
                          <button type="button" onClick={() => handleReviewLeave(lv._id, 'Rejected')} className="min-h-[38px] bg-[#A4432F] hover:bg-[#8B3624] text-white px-3.5 rounded-[6px] text-xs font-semibold">Reject</button>
                        </>
                      ) : (
                        <span className={`text-xs px-2.5 py-1 rounded-[4px] font-medium ${
                          lv.status === 'Approved'
                            ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]'
                            : 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#A4432F] dark:text-[#FCA5A5]'
                        }`}>{lv.status}</span>
                      )}
                    </div>
                  </div>
                ))}
                {leaveRequests.length === 0 && (
                  <p className="text-sm text-[var(--color-muted)]">No leave requests for this class.</p>
                )}
              </div>
            ) : (
              <form onSubmit={handleSendClassNotice} className="space-y-3">
                <h3 className="text-sm font-bold text-[var(--color-text)]">
                  Send Notice to {selectedClass.name} – {selectedClass.section}
                </h3>
                <textarea
                  className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] p-3 text-base text-[var(--color-text)] h-28 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                  placeholder="Write a notice for all students in this class..."
                  value={noticeText}
                  onChange={(e) => setNoticeText(e.target.value)}
                  required
                />
                <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-6 rounded-[6px] font-semibold text-sm inline-flex items-center gap-2">
                  <BsCheckCircleFill aria-hidden="true" /> Send Notice
                </button>
              </form>
            )}
          </section>
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[var(--color-surface)] border-t border-[var(--color-border)] grid grid-cols-4"
      >
        {[
          { id: 'attendance', label: 'Attendance', Icon: BsCalendarCheck, needsClass: true },
          { id: 'homework', label: 'Homework', Icon: BsBookHalf, needsClass: true },
          { id: 'notice', label: 'Notices', Icon: BsMegaphone, needsClass: true },
          { id: 'timetable', label: 'Timetable', Icon: BsCalendarWeek, needsClass: false }
        ].map(({ id, label, Icon, needsClass }) => {
          const disabled = needsClass && !selectedClass;
          const active = activeTab === id;
          return (
            <button
              type="button"
              key={id}
              disabled={disabled}
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium disabled:opacity-40 ${
                active ? 'text-[#1E3A5F] dark:text-[#93C5FD]' : 'text-[var(--color-muted)]'
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default TeacherDashboard;
