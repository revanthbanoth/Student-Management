import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Link } from 'react-router-dom';
import BackButton from '../BackButton';
import { useToast } from '../../context/ToastContext';
import { BsPlus, BsTrash } from 'react-icons/bs';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const { toast } = useToast();

  const fetchClasses = () => {
    setLoading(true);
    setLoadError('');
    api.get('/class/classes')
      .then((res) => setClasses(res.data))
      .catch((err) => setLoadError(err.response?.data?.message || 'Unable to load classes.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      try {
        const res = await api.delete(`/class/class/${id}`);
        if (res.data.deleted) {
          toast.success('Class archived.');
          fetchClasses();
        } else {
          toast.error('Failed to delete');
        }
      } catch (err) {
        console.log(err);
        toast.error('Error deleting class');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-3">
          <BackButton to="/dashboard" />
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Classes</h1>
        </div>
        <Link
          to="/dashboard/add-class"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-semibold transition-colors"
        >
          <BsPlus size={20} aria-hidden="true" /> Add Class
        </Link>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
            <tr>
              <th className="p-4 font-semibold">Class Name</th>
              <th className="p-4 font-semibold">Section</th>
              <th className="p-4 font-semibold">Teacher In-Charge</th>
              <th className="p-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {classes.map((cls) => (
              <tr key={cls._id} className="hover:bg-[var(--color-paper)]/60">
                <td className="p-4 font-semibold text-[var(--color-text)]">{cls.name}</td>
                <td className="p-4 text-[var(--color-muted)]">{cls.section}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-[4px] text-xs font-medium ${
                    cls.teacher_id
                      ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]'
                      : 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#A4432F] dark:text-[#FCA5A5]'
                  }`}>
                    {cls.teacher_id?.username || 'Unassigned'}
                  </span>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    aria-label={`Archive ${cls.name} ${cls.section}`}
                    onClick={() => handleDelete(cls._id)}
                    className="inline-flex items-center gap-1.5 text-[#A4432F] dark:text-[#FCA5A5] hover:underline font-medium min-h-[36px]"
                  >
                    <BsTrash size={15} aria-hidden="true" /> Archive
                  </button>
                </td>
              </tr>
            ))}
            {loading ? (
              <tr><td colSpan="4" className="p-10 text-center text-[var(--color-muted)]">Loading classes...</td></tr>
            ) : loadError ? (
              <tr>
                <td colSpan="4" className="p-10 text-center text-[#A4432F] dark:text-[#FCA5A5]">
                  <p className="mb-3">{loadError}</p>
                  <button type="button" onClick={fetchClasses} className="min-h-[38px] px-4 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold">Retry</button>
                </td>
              </tr>
            ) : classes.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-10 text-center text-[var(--color-muted)]">
                  No classes found. Add one to get started.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Classes;
