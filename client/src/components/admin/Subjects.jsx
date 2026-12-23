import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ name: '', code: '', description: '' });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadSubjects = () => {
    setLoading(true);
    setLoadError('');
    api.get('/subject')
      .then((res) => setSubjects(res.data))
      .catch((err) => setLoadError(err.response?.data?.message || 'Unable to load subjects.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/subject', form);
      setForm({ name: '', code: '', description: '' });
      setFeedback({ type: 'success', text: 'Subject created.' });
      loadSubjects();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create subject.' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Archive this subject?')) return;
    await api.delete(`/subject/${id}`);
    loadSubjects();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Subjects</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label htmlFor="sub-name" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Subject Name</label>
          <input id="sub-name" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" placeholder="Mathematics" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div>
          <label htmlFor="sub-code" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Code</label>
          <input id="sub-code" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] uppercase" placeholder="MATH101" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
        </div>
        <div>
          <label htmlFor="sub-desc" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Description</label>
          <input id="sub-desc" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" placeholder="Optional" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold px-5 rounded-[6px] text-sm">Add Subject</button>
        {feedback.text && (
          <p className={`md:col-span-4 text-sm ${feedback.type === 'error' ? 'text-[#A4432F]' : 'text-[#15803D]'}`}>{feedback.text}</p>
        )}
      </form>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
            <tr>
              <th className="p-4 font-semibold">Code</th>
              <th className="p-4 font-semibold">Name</th>
              <th className="p-4 font-semibold">Description</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {subjects.map((s) => (
              <tr key={s._id} className="hover:bg-[var(--color-paper)]/60">
                <td className="p-4 font-mono text-[#1E3A5F] dark:text-[#93C5FD] font-medium">{s.code}</td>
                <td className="p-4 font-semibold text-[var(--color-text)]">{s.name}</td>
                <td className="p-4 text-[var(--color-muted)]">{s.description || '-'}</td>
                <td className="p-4">
                  <button type="button" onClick={() => handleDelete(s._id)} className="text-[#A4432F] dark:text-[#FCA5A5] hover:underline font-medium">Archive</button>
                </td>
              </tr>
            ))}
            {loading ? (
              <tr><td colSpan="4" className="p-8 text-center text-[var(--color-muted)]">Loading subjects...</td></tr>
            ) : loadError ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-[#A4432F] dark:text-[#FCA5A5]">
                  <p className="mb-3">{loadError}</p>
                  <button type="button" onClick={loadSubjects} className="min-h-[38px] px-4 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold">Retry</button>
                </td>
              </tr>
            ) : subjects.length === 0 ? (
              <tr><td colSpan="4" className="p-8 text-center text-[var(--color-muted)]">No subjects added yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Subjects;
