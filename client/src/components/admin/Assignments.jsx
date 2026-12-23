import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ teacher_id: '', class_id: '', subject_id: '', academicYear_id: '' });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadAll = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [a, t, c, s, y] = await Promise.all([
        api.get('/assignment'),
        api.get('/teacher/teachers'),
        api.get('/class/classes'),
        api.get('/subject'),
        api.get('/academic-year')
      ]);
      setAssignments(a.data);
      setTeachers(Array.isArray(t.data) ? t.data : t.data.teachers || []);
      setClasses(c.data);
      setSubjects(s.data);
      setYears(y.data);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/assignment', form);
      setFeedback({ type: 'success', text: 'Teacher assigned to subject and class.' });
      setForm({ teacher_id: '', class_id: '', subject_id: '', academicYear_id: '' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create assignment.' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this assignment?')) return;
    await api.delete(`/assignment/${id}`);
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Teacher Assignments</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <select aria-label="Select Teacher" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })} required>
          <option value="">Select Teacher</option>
          {teachers.map((t) => <option key={t._id} value={t._id}>{t.username}</option>)}
        </select>
        <select aria-label="Select Class" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} required>
          <option value="">Select Class</option>
          {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
        </select>
        <select aria-label="Select Subject" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value })} required>
          <option value="">Select Subject</option>
          {subjects.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
        </select>
        <select aria-label="Academic Year" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={form.academicYear_id} onChange={(e) => setForm({ ...form, academicYear_id: e.target.value })} required>
          <option value="">Academic Year</option>
          {years.map((y) => <option key={y._id} value={y._id}>{y.name}{y.isCurrent ? ' (Current)' : ''}</option>)}
        </select>
        <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold px-5 rounded-[6px] text-sm">Assign</button>
        {feedback.text && (
          <p className={`md:col-span-5 text-sm ${feedback.type === 'error' ? 'text-[#A4432F]' : 'text-[#15803D]'}`}>{feedback.text}</p>
        )}
      </form>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
            <tr>
              <th className="p-4 font-semibold">Teacher</th>
              <th className="p-4 font-semibold">Class</th>
              <th className="p-4 font-semibold">Subject</th>
              <th className="p-4 font-semibold">Academic Year</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {assignments.map((a) => (
              <tr key={a._id} className="hover:bg-[var(--color-paper)]/60">
                <td className="p-4 font-semibold text-[var(--color-text)]">{a.teacher_id?.username || '-'}</td>
                <td className="p-4 text-[var(--color-muted)]">{a.class_id ? `${a.class_id.name} - ${a.class_id.section}` : '-'}</td>
                <td className="p-4 text-[#1E3A5F] dark:text-[#93C5FD] font-medium">{a.subject_id ? `${a.subject_id.name} (${a.subject_id.code})` : '-'}</td>
                <td className="p-4 text-[var(--color-muted)] tabular-nums">{a.academicYear_id?.name || '-'}</td>
                <td className="p-4">
                  <button type="button" onClick={() => handleDelete(a._id)} className="text-[#A4432F] dark:text-[#FCA5A5] hover:underline font-medium">Remove</button>
                </td>
              </tr>
            ))}
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center text-[var(--color-muted)]">Loading assignments...</td></tr>
            ) : loadError ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#A4432F] dark:text-[#FCA5A5]">
                  <p className="mb-3">{loadError}</p>
                  <button type="button" onClick={loadAll} className="min-h-[38px] px-4 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold">Retry</button>
                </td>
              </tr>
            ) : assignments.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-[var(--color-muted)]">No assignments yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Assignments;
