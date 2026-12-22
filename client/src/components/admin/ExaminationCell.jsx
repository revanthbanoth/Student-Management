import React, { useState, useEffect } from 'react';
import api from '../../api';
import { useToast } from '../../context/ToastContext';
import { BsPlus, BsCheckCircleFill, BsExclamationTriangleFill } from 'react-icons/bs';
import BackButton from '../BackButton';

const inputCls =
  'w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] px-3 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]';

const ExaminationCell = () => {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [rows, setRows] = useState([{ subject: '', date: '', time: '' }]);
  const [status, setStatus] = useState({ type: '', message: '' });

  const [exams, setExams] = useState([]);
  const [hallTicketModal, setHallTicketModal] = useState({ open: false, exam: null });
  const [targetAudience, setTargetAudience] = useState('all-students');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [releasing, setReleasing] = useState(false);
  const [releaseError, setReleaseError] = useState('');
  const [classList, setClassList] = useState([]);

  const [manageModal, setManageModal] = useState({ open: false, exam: null });
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/class/classes');
      setClassList(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchExams = async () => {
    try {
      const res = await api.get('/exam/all');
      setExams(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await api.get('/student/students');
      setStudents(Array.isArray(res.data) ? res.data : res.data.students || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchExams();
    fetchClasses();
    fetchStudents();
  }, []);

  const handleRowChange = (index, field, value) => {
    const newRows = [...rows];
    newRows[index][field] = value;
    setRows(newRows);
  };

  const addRow = () => setRows([...rows, { subject: '', date: '', time: '' }]);

  const removeRow = (index) => {
    const newRows = [...rows];
    newRows.splice(index, 1);
    setRows(newRows);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setStatus({ type: 'loading', message: 'Publishing exam schedule...' });
      const res = await api.post('/exam/create', {
        title,
        description,
        startDate,
        endDate,
        timetable: rows.map((r) => ({ subject: r.subject, date: r.date, time: r.time }))
      });

      if (res.data.success) {
        setStatus({ type: 'success', message: 'Exam dates released and notifications sent to all students and teachers.' });
        setTitle('');
        setStartDate('');
        setEndDate('');
        setDescription('');
        setRows([{ subject: '', date: '', time: '' }]);
        fetchExams();
      }
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', message: 'Failed to publish exam schedule.' });
    }
  };

  const openManageModal = (exam) => {
    setManageModal({ open: true, exam });
    setSearchQuery('');
  };

  const toggleBlockStudent = async (studentId, action) => {
    try {
      const res = await api.put(`/exam/block/${manageModal.exam._id}`, { studentId, action });
      if (res.data.success) {
        setManageModal((prev) => ({
          ...prev,
          exam: { ...prev.exam, blockedCandidates: res.data.blockedCandidates }
        }));
        setExams((prev) =>
          prev.map((e) => (e._id === manageModal.exam._id ? { ...e, blockedCandidates: res.data.blockedCandidates } : e))
        );
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update access');
    }
  };

  const openHallTicketModal = (exam) => {
    setHallTicketModal({ open: true, exam });
    setTargetAudience('all-students');
    setSelectedGrade('');
    setReleaseError('');
  };

  const confirmSendHallTicket = async () => {
    const { exam } = hallTicketModal;
    if (!exam) return;

    if (targetAudience === 'grade-students' && !selectedGrade) {
      setReleaseError('Please select a grade before releasing the hall ticket.');
      toast.error('Please select a grade/class');
      return;
    }

    setReleasing(true);
    setReleaseError('');

    try {
      await api.put(`/exam/release/${exam._id}`);

      const payload = {
        recipient_role: targetAudience,
        message: `Hall Ticket released for ${exam.title}. Check your Examination Schedule to download it.`,
        type: 'exam'
      };

      if (targetAudience === 'grade-students') {
        payload.target_grade = selectedGrade;
        payload.message = `Hall Ticket released for ${exam.title} (Grade: ${selectedGrade}). Check your Examination Schedule.`;
      }

      try {
        await api.post('/notification/send', payload);
        toast.success(`Hall ticket released & notified for ${exam.title}.`);
        setStatus({ type: 'success', message: `Hall Ticket released and sent to students for ${exam.title}.` });
      } catch (notifErr) {
        const notifMsg = notifErr.response?.data?.message || 'Notification could not be sent.';
        toast.error(`Hall ticket released, but ${notifMsg}`);
        setStatus({ type: 'error', message: `Hall ticket released, but ${notifMsg}` });
      }

      setHallTicketModal({ open: false, exam: null });
      fetchExams();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to release hall ticket. Please try again.';
      console.error(err);
      setReleaseError(msg);
      toast.error(msg);
      setStatus({ type: 'error', message: msg });
    } finally {
      setReleasing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Examination Cell</h1>
          <p className="text-xs text-[var(--color-muted)]">Schedule examinations, release hall tickets, and manage student eligibility.</p>
        </div>
      </div>

      {/* Release Hall Ticket Modal */}
      {hallTicketModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 max-w-md w-full shadow-lg relative space-y-5">
            <button type="button" aria-label="Close" onClick={() => setHallTicketModal({ open: false, exam: null })} className="absolute top-4 right-4 text-xl text-[var(--color-muted)] hover:text-[var(--color-text)] w-9 h-9">
              &times;
            </button>
            <div>
              <h3 className="text-lg font-bold text-[var(--color-text)]">Release Hall Ticket</h3>
              <p className="text-sm text-[var(--color-muted)] mt-1">Select recipients for <strong>{hallTicketModal.exam?.title}</strong>:</p>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-center gap-3 p-3 rounded-[6px] border border-[var(--color-border)] cursor-pointer hover:bg-[var(--color-paper)]">
                <input type="radio" name="audience" checked={targetAudience === 'all-students'} onChange={() => setTargetAudience('all-students')} className="accent-[#1E3A5F]" />
                <span className="text-sm text-[var(--color-text)]">All Students</span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-[6px] border border-[var(--color-border)] cursor-pointer hover:bg-[var(--color-paper)]">
                <input type="radio" name="audience" checked={targetAudience === 'grade-students'} onChange={() => setTargetAudience('grade-students')} className="accent-[#1E3A5F]" />
                <span className="text-sm text-[var(--color-text)]">Specific Grade / Class</span>
              </label>

              {targetAudience === 'grade-students' && (
                <select value={selectedGrade} onChange={(e) => setSelectedGrade(e.target.value)} className={inputCls}>
                  <option value="">-- Select Grade --</option>
                  {[...new Set(classList.map((c) => c.grade || c.name))].map((g, idx) => (
                    <option key={idx} value={g}>{g}</option>
                  ))}
                </select>
              )}
            </div>

            {releaseError && (
              <div role="alert" className="p-3 rounded-[6px] bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] text-sm text-[#A4432F] dark:text-[#FCA5A5]">
                {releaseError}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button type="button" disabled={releasing} onClick={() => setHallTicketModal({ open: false, exam: null })} className="min-h-[40px] px-4 rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)] text-[var(--color-text)] text-sm font-medium disabled:opacity-50">Cancel</button>
              <button type="button" disabled={releasing} onClick={confirmSendHallTicket} className="min-h-[40px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-5 rounded-[6px] font-semibold text-sm disabled:opacity-60">
                {releasing ? 'Releasing...' : 'Release & Notify'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Exam Form */}
      <div className="bg-[var(--color-surface)] rounded-[8px] p-6 border border-[var(--color-border)] max-w-4xl">
        <h2 className="text-base font-bold text-[var(--color-text)] mb-4">Publish New Exam Schedule</h2>

        {status.message && (
          <div className={`p-3.5 rounded-[6px] mb-5 flex items-center gap-2.5 text-sm border ${
            status.type === 'success'
              ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#065F46]'
              : status.type === 'error'
                ? 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#A4432F] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#7F1D1D]'
                : 'bg-[var(--color-paper)] text-[var(--color-text)] border-[var(--color-border)]'
          }`}>
            {status.type === 'success' ? <BsCheckCircleFill className="shrink-0" /> : <BsExclamationTriangleFill className="shrink-0" />}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="ex-title" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Exam Title</label>
              <input id="ex-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Mid-Term Examinations 2026" className={inputCls} required />
            </div>
            <div>
              <label htmlFor="ex-start" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Start Date</label>
              <input id="ex-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} required />
            </div>
            <div>
              <label htmlFor="ex-end" className="block text-xs font-medium text-[var(--color-muted)] mb-1">End Date</label>
              <input id="ex-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputCls} required />
            </div>
          </div>

          <div>
            <label htmlFor="ex-desc" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Description / Instructions</label>
            <textarea id="ex-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="General instructions for students..." className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] p-3 focus:ring-2 focus:ring-[#1E3A5F] outline-none min-h-[96px]" />
          </div>

          <div className="bg-[var(--color-paper)] p-4 rounded-[6px] border border-[var(--color-border)]">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <span className="text-sm font-bold text-[var(--color-text)]">Timetable Schedule</span>
              <button type="button" onClick={addRow} className="inline-flex items-center gap-1 min-h-[36px] text-xs font-semibold bg-[#1E3A5F] hover:bg-[#162C49] text-white px-3 rounded-[6px]">
                <BsPlus size={16} aria-hidden="true" /> Add Subject
              </button>
            </div>

            <div className="space-y-3">
              {rows.map((row, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-[var(--color-surface)] p-3 rounded-[6px] border border-[var(--color-border)]">
                  <div className="md:col-span-5">
                    <label className="block text-xs text-[var(--color-muted)] mb-1">Subject</label>
                    <input type="text" value={row.subject} onChange={(e) => handleRowChange(index, 'subject', e.target.value)} placeholder="Mathematics" className={inputCls} required />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs text-[var(--color-muted)] mb-1">Date</label>
                    <input type="date" value={row.date} onChange={(e) => handleRowChange(index, 'date', e.target.value)} className={inputCls} required />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs text-[var(--color-muted)] mb-1">Time</label>
                    <input type="text" value={row.time} onChange={(e) => handleRowChange(index, 'time', e.target.value)} placeholder="10:00 AM - 01:00 PM" className={inputCls} required />
                  </div>
                  <div className="md:col-span-1 flex justify-end md:justify-center">
                    {rows.length > 1 && (
                      <button type="button" onClick={() => removeRow(index)} className="text-[#A4432F] hover:opacity-75 min-w-[36px] min-h-[36px] text-lg" title="Remove" aria-label="Remove row">
                        &times;
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold px-6 rounded-[6px] text-sm transition-colors">
              Publish & Notify
            </button>
          </div>
        </form>
      </div>

      {/* Access Control Modal */}
      {manageModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 max-w-2xl w-full shadow-lg relative flex flex-col max-h-[85vh]">
            <button type="button" aria-label="Close" onClick={() => setManageModal({ open: false, exam: null })} className="absolute top-4 right-4 text-xl text-[var(--color-muted)] hover:text-[var(--color-text)] w-9 h-9">
              &times;
            </button>
            <h3 className="text-lg font-bold text-[var(--color-text)]">Manage Hall Ticket Access</h3>
            <p className="text-xs text-[var(--color-muted)] mb-4">Exam: <span className="font-semibold text-[var(--color-text)]">{manageModal.exam?.title}</span></p>

            <input
              type="text"
              placeholder="Search student by name or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${inputCls} mb-4`}
            />

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 border-t border-[var(--color-border)] pt-4">
              {students
                .filter((s) => (s.username || '').toLowerCase().includes(searchQuery.toLowerCase()) || (s.roll || '').toLowerCase().includes(searchQuery.toLowerCase()))
                .map((student) => {
                  const isBlocked = manageModal.exam?.blockedCandidates?.includes(student._id);
                  return (
                    <div key={student._id} className="flex justify-between items-center bg-[var(--color-paper)] p-3 rounded-[6px] border border-[var(--color-border)] gap-3">
                      <div>
                        <p className="font-semibold text-sm text-[var(--color-text)]">{student.username}</p>
                        <p className="text-xs text-[var(--color-muted)] tabular-nums">Roll: {student.roll} | Grade: {student.grade}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBlockStudent(student._id, isBlocked ? 'unblock' : 'block')}
                        className={`min-h-[36px] px-3.5 rounded-[6px] text-xs font-semibold transition-colors ${
                          isBlocked
                            ? 'bg-[#A4432F] hover:bg-[#8B3624] text-white'
                            : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[#ECE7DD] dark:hover:bg-[#232F40]'
                        }`}
                      >
                        {isBlocked ? 'Blocked' : 'Block Access'}
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Published Exams */}
      <div className="bg-[var(--color-surface)] rounded-[8px] p-6 border border-[var(--color-border)] max-w-4xl">
        <h2 className="text-base font-bold text-[var(--color-text)] mb-4">Published Exams</h2>
        <div className="space-y-3">
          {exams.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)]">No exams published yet.</p>
          ) : (
            exams.map((exam) => (
              <div key={exam._id} className="bg-[var(--color-paper)] p-4 rounded-[6px] border border-[var(--color-border)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-base font-bold text-[var(--color-text)]">{exam.title}</h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)] mt-1 tabular-nums">
                    <span>{new Date(exam.startDate).toLocaleDateString()} – {new Date(exam.endDate).toLocaleDateString()}</span>
                    {exam.isReleased ? (
                      <span className="px-2 py-0.5 rounded-[4px] font-medium bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]">Released</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-[4px] font-medium bg-[#FFFBEB] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D]">Not Released</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openManageModal(exam)}
                    className="min-h-[40px] bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[#ECE7DD] dark:hover:bg-[#232F40] text-[var(--color-text)] px-3.5 rounded-[6px] font-medium text-xs"
                  >
                    Manage Access
                  </button>

                  {!exam.isReleased && (
                    <button
                      type="button"
                      onClick={() => openHallTicketModal(exam)}
                      className="min-h-[40px] bg-[#15803D] hover:bg-[#166534] text-white px-3.5 rounded-[6px] font-semibold inline-flex items-center gap-1.5 text-xs"
                    >
                      <BsCheckCircleFill aria-hidden="true" /> Release Hall Ticket
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ExaminationCell;
