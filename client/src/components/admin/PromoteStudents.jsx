import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';
import ConfirmDialog from '../ui/ConfirmDialog';

const normalizeGradeKey = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/^(grade|class|std|standard)\s*/i, '')
    .replace(/(st|nd|rd|th)(\s*(grade|class|std|standard))?$/i, '')
    .replace(/\s*(grade|class|std|standard)$/i, '')
    .trim();

const normalizeSectionKey = (value = '') => String(value).trim().toLowerCase();

const studentMatchesClass = (student, cls) => {
  if (!cls) return false;
  const studentClassId = student.class_id?._id || student.class_id;
  if (studentClassId && String(studentClassId) === String(cls._id)) return true;
  return (
    normalizeGradeKey(student.grade) === normalizeGradeKey(cls.name) &&
    normalizeSectionKey(student.section) === normalizeSectionKey(cls.section)
  );
};

const PromoteStudents = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sourceClassId, setSourceClassId] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [targetClassId, setTargetClassId] = useState('');
  const [graduate, setGraduate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([api.get('/student/students'), api.get('/class/classes')]);
      setStudents(Array.isArray(sRes.data) ? sRes.data : sRes.data.students || []);
      setClasses(Array.isArray(cRes.data) ? cRes.data : []);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load students and classes. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const sourceClass = classes.find((c) => c._id === sourceClassId);
  const targetClass = classes.find((c) => c._id === targetClassId);
  const availableTargetClasses = classes.filter((c) => c._id !== sourceClassId);

  const filteredStudents = sourceClass
    ? students.filter((s) => studentMatchesClass(s, sourceClass))
    : [];

  const isSameClass = !graduate && sourceClassId && targetClassId && sourceClassId === targetClassId;
  const canSubmit =
    selectedIds.length > 0 &&
    Boolean(sourceClassId) &&
    (graduate || (Boolean(targetClassId) && !isSameClass)) &&
    !submitting;

  const toggleId = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    if (selectedIds.length === filteredStudents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredStudents.map((s) => s._id));
    }
  };

  const handleOpenConfirm = () => {
    setFeedback({ type: '', text: '' });
    if (selectedIds.length === 0) {
      setFeedback({ type: 'error', text: 'Please select at least one student.' });
      return;
    }
    if (!graduate && !targetClassId) {
      setFeedback({ type: 'error', text: 'Please select a target class.' });
      return;
    }
    if (isSameClass) {
      setFeedback({ type: 'error', text: 'Source and target classes cannot be the same.' });
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmPromote = async () => {
    setConfirmOpen(false);
    setSubmitting(true);
    try {
      const payload = graduate
        ? { studentIds: selectedIds, graduate: true }
        : { studentIds: selectedIds, targetClassId };
      const res = await api.post('/student/promote', payload);
      setFeedback({
        type: 'success',
        text: `Successfully updated ${res.data.count} student(s).`
      });
      setSelectedIds([]);
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Promotion failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Year-End Promotion</h1>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 flex flex-wrap gap-4 items-end">
        <div>
          <label htmlFor="prom-from" className="block text-xs font-medium text-[var(--color-muted)] mb-1">From Class</label>
          <select
            id="prom-from"
            className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]"
            value={sourceClassId}
            onChange={(e) => {
              const nextSource = e.target.value;
              setSourceClassId(nextSource);
              setSelectedIds([]);
              if (nextSource && nextSource === targetClassId) {
                setTargetClassId('');
              }
            }}
          >
            <option value="">Select Source Class</option>
            {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm text-[var(--color-text)] min-h-[44px] cursor-pointer">
          <input type="checkbox" checked={graduate} onChange={(e) => setGraduate(e.target.checked)} className="w-4 h-4 accent-[#1E3A5F]" />
          Mark as Graduated
        </label>

        {!graduate && (
          <div>
            <label htmlFor="prom-to" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Promote To Class</label>
            <select
              id="prom-to"
              className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]"
              value={targetClassId}
              onChange={(e) => setTargetClassId(e.target.value)}
            >
              <option value="">Select Target Class</option>
              {availableTargetClasses.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
            </select>
          </div>
        )}

        <button
          type="button"
          disabled={!canSubmit}
          onClick={handleOpenConfirm}
          className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 rounded-[6px] text-sm"
        >
          {submitting ? 'Updating...' : 'Apply Promotion'}
        </button>

        {feedback.text && (
          <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`w-full text-sm ${feedback.type === 'error' ? 'text-[#A4432F] dark:text-[#FCA5A5]' : 'text-[#15803D] dark:text-[#6EE7B7]'}`}>
            {feedback.text}
          </p>
        )}
      </div>

      {sourceClass && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
              <tr>
                <th className="p-4">
                  <input
                    aria-label="Select all students"
                    type="checkbox"
                    className="w-4 h-4 accent-[#1E3A5F]"
                    checked={filteredStudents.length > 0 && selectedIds.length === filteredStudents.length}
                    onChange={toggleAll}
                  />
                </th>
                <th className="p-4 font-semibold">Roll</th>
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {loading ? (
                <tr><td colSpan="4" className="p-8 text-center text-[var(--color-muted)]">Loading students...</td></tr>
              ) : filteredStudents.map((s) => (
                <tr key={s._id} className="hover:bg-[var(--color-paper)]/60">
                  <td className="p-4">
                    <input
                      aria-label={`Select ${s.username}`}
                      type="checkbox"
                      className="w-4 h-4 accent-[#1E3A5F]"
                      checked={selectedIds.includes(s._id)}
                      onChange={() => toggleId(s._id)}
                    />
                  </td>
                  <td className="p-4 font-mono text-[var(--color-muted)] tabular-nums">{s.roll}</td>
                  <td className="p-4 font-semibold text-[var(--color-text)]">{s.username}</td>
                  <td className="p-4 text-[var(--color-muted)]">{s.status || 'Active'}</td>
                </tr>
              ))}
              {!loading && filteredStudents.length === 0 && (
                <tr><td colSpan="4" className="p-8 text-center text-[var(--color-muted)]">No students in this class.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={graduate ? 'Confirm Graduation' : 'Confirm Student Promotion'}
        message={
          graduate
            ? `Mark ${selectedIds.length} student(s) from ${sourceClass?.name} - ${sourceClass?.section} as Graduated?`
            : `Promote ${selectedIds.length} student(s) from ${sourceClass?.name} - ${sourceClass?.section} to ${targetClass?.name} - ${targetClass?.section}?`
        }
        confirmLabel={graduate ? 'Mark Graduated' : 'Promote'}
        onConfirm={handleConfirmPromote}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default PromoteStudents;
