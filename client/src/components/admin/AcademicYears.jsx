import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const AcademicYears = () => {
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ name: '', startDate: '', endDate: '', isCurrent: true });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadYears = () => {
    setLoading(true);
    setLoadError('');
    api.get('/academic-year')
      .then((res) => setYears(res.data))
      .catch((err) => setLoadError(err.response?.data?.message || 'Unable to load academic years.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadYears();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/academic-year', form);
      setForm({ name: '', startDate: '', endDate: '', isCurrent: false });
      setFeedback({ type: 'success', text: 'Academic year created.' });
      loadYears();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create academic year.' });
    }
  };

  const handleSetCurrent = async (id) => {
    await api.put(`/academic-year/${id}/current`);
    loadYears();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Archive this academic year?')) return;
    await api.delete(`/academic-year/${id}`);
    loadYears();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Academic Years</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label htmlFor="ay-name" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Name</label>
          <input id="ay-name" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" placeholder="2026-2027" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div>
          <label htmlFor="ay-start" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Start Date</label>
          <input id="ay-start" type="date" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
        </div>
        <div>
          <label htmlFor="ay-end" className="block text-xs font-medium text-[var(--color-muted)] mb-1">End Date</label>
          <input id="ay-end" type="date" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-[var(--color-text)] cursor-pointer min-h-[44px]">
            <input type="checkbox" checked={form.isCurrent} onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })} className="w-4 h-4 accent-[#1E3A5F]" />
            Current
          </label>
          <button type="submit" className="ml-auto min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold px-5 rounded-[6px] text-sm">Add</button>
        </div>
        {feedback.text && (
          <p className={`md:col-span-4 text-sm ${feedback.type === 'error' ? 'text-[#A4432F]' : 'text-[#15803D]'}`}>{feedback.text}</p>
        )}
      </form>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
            <tr>
              <th className="p-4 font-semibold">Name</th>
              <th className="p-4 font-semibold">Dates</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {years.map((y) => (
              <tr key={y._id} className="hover:bg-[var(--color-paper)]/60">
                <td className="p-4 font-semibold text-[var(--color-text)] tabular-nums">{y.name}</td>
                <td className="p-4 text-[var(--color-muted)] tabular-nums whitespace-nowrap">
                  {new Date(y.startDate).toLocaleDateString()} – {new Date(y.endDate).toLocaleDateString()}
                </td>
                <td className="p-4">
                  {y.isCurrent ? (
                    <span className="px-2.5 py-1 rounded-[4px] text-xs font-medium bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]">Current</span>
                  ) : (
                    <span className="text-[var(--color-muted)] text-xs">Inactive</span>
                  )}
                </td>
                <td className="p-4 flex gap-4 whitespace-nowrap">
                  {!y.isCurrent && (
                    <button type="button" onClick={() => handleSetCurrent(y._id)} className="text-[#1E3A5F] dark:text-[#93C5FD] hover:underline font-medium">Set Current</button>
                  )}
                  <button type="button" onClick={() => handleDelete(y._id)} className="text-[#A4432F] dark:text-[#FCA5A5] hover:underline font-medium">Archive</button>
                </td>
              </tr>
            ))}
            {loading ? (
              <tr><td colSpan="4" className="p-8 text-center text-[var(--color-muted)]">Loading academic years...</td></tr>
            ) : loadError ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-[#A4432F] dark:text-[#FCA5A5]">
                  <p className="mb-3">{loadError}</p>
                  <button type="button" onClick={loadYears} className="min-h-[38px] px-4 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold">Retry</button>
                </td>
              </tr>
            ) : years.length === 0 ? (
              <tr><td colSpan="4" className="p-8 text-center text-[var(--color-muted)]">No academic years yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AcademicYears;
