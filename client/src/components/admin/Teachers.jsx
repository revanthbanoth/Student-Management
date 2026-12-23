import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BsPlus, BsPencilSquare, BsTrash, BsKeyFill } from 'react-icons/bs';
import BackButton from '../BackButton';
import api from '../../api';

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [resetModal, setResetModal] = useState({ open: false, teacher: null, newPassword: '' });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const params = { page, limit: 15 };
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/teacher/teachers', { params });
      setTeachers(res.data.teachers || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load teachers.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleDelete = async (id) => {
    if (!window.confirm('Archive this teacher?')) return;
    try {
      await api.delete(`/teacher/teacher/${id}`);
      setFeedback({ type: 'success', text: 'Teacher archived.' });
      fetchTeachers();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error archiving teacher.' });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/teacher/teacher/${resetModal.teacher._id}/reset-password`, {
        newPassword: resetModal.newPassword
      });
      setFeedback({ type: 'success', text: `Password reset for ${resetModal.teacher.username}.` });
      setResetModal({ open: false, teacher: null, newPassword: '' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Password reset failed.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-3">
          <BackButton to="/dashboard" />
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Teachers</h1>
        </div>
        <Link
          to="/dashboard/add-teacher"
          className="inline-flex items-center gap-1.5 min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-4 rounded-[6px] font-semibold text-sm transition-colors"
        >
          <BsPlus size={20} aria-hidden="true" /> Add Teacher
        </Link>
      </div>

      {feedback.text && (
        <div className={`p-3 rounded-[6px] border text-sm ${
          feedback.type === 'error'
            ? 'bg-[#FEF2F2] dark:bg-[#3A1E1E] border-[#FECACA] dark:border-[#7F1D1D] text-[#A4432F] dark:text-[#FCA5A5]'
            : 'bg-[#ECFDF5] dark:bg-[#132E24] border-[#A7F3D0] dark:border-[#065F46] text-[#15803D] dark:text-[#6EE7B7]'
        }`}>
          {feedback.text}
        </div>
      )}

      <input
        aria-label="Search teachers"
        className="w-full max-w-md min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3.5 text-base text-[var(--color-text)] placeholder:text-[var(--color-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
        placeholder="Search name, email, subject, or contact..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Name</th>
              <th className="px-5 py-3.5 font-semibold">Subject</th>
              <th className="px-5 py-3.5 font-semibold">Email</th>
              <th className="px-5 py-3.5 font-semibold">Contact</th>
              <th className="px-5 py-3.5 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {teachers.map((t) => (
              <tr key={t._id} className="hover:bg-[var(--color-paper)]/60">
                <td className="px-5 py-3.5 font-semibold text-[var(--color-text)]">{t.username}</td>
                <td className="px-5 py-3.5 text-[var(--color-text)]">{t.subject}</td>
                <td className="px-5 py-3.5 text-[var(--color-muted)]">{t.email}</td>
                <td className="px-5 py-3.5 text-[var(--color-muted)] tabular-nums">{t.contact}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Link to={`/dashboard/edit-teacher/${t._id}`} className="text-[#1E3A5F] dark:text-[#93C5FD] hover:opacity-75 p-1" title="Edit" aria-label={`Edit ${t.username}`}><BsPencilSquare size={17} /></Link>
                    <button type="button" onClick={() => setResetModal({ open: true, teacher: t, newPassword: '' })} className="text-[#C98A1B] hover:opacity-75 p-1" title="Reset Password" aria-label={`Reset password for ${t.username}`}><BsKeyFill size={17} /></button>
                    <button type="button" onClick={() => handleDelete(t._id)} className="text-[#A4432F] dark:text-[#FCA5A5] hover:opacity-75 p-1" title="Archive" aria-label={`Archive ${t.username}`}><BsTrash size={17} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center text-[var(--color-muted)]">Loading teachers...</td></tr>
            ) : loadError ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-[#A4432F] dark:text-[#FCA5A5]">
                  <p className="mb-3">{loadError}</p>
                  <button type="button" onClick={fetchTeachers} className="min-h-[38px] px-4 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold">Retry</button>
                </td>
              </tr>
            ) : teachers.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-[var(--color-muted)]">No teachers found.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center text-sm text-[var(--color-muted)]">
        <span className="tabular-nums">Page {page} of {totalPages}</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="min-h-[40px] px-4 rounded-[6px] bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] disabled:opacity-40">Prev</button>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="min-h-[40px] px-4 rounded-[6px] bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] disabled:opacity-40">Next</button>
        </div>
      </div>

      {resetModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleResetPassword} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 max-w-sm w-full space-y-4 shadow-lg">
            <h3 className="text-lg font-bold text-[var(--color-text)]">Reset Password: {resetModal.teacher?.username}</h3>
            <input
              type="password"
              minLength={6}
              required
              placeholder="New password (min 6 chars)"
              className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]"
              value={resetModal.newPassword}
              onChange={(e) => setResetModal((prev) => ({ ...prev, newPassword: e.target.value }))}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetModal({ open: false, teacher: null, newPassword: '' })} className="min-h-[40px] px-4 rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)] text-[var(--color-text)] text-sm font-medium">Cancel</button>
              <button type="submit" className="min-h-[40px] px-4 rounded-[6px] bg-[#C98A1B] hover:bg-[#B07714] text-white text-sm font-semibold">Reset</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Teachers;
