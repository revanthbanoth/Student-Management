import React, { useState, useEffect } from 'react';
import api from '../../api';
import { useNavigate } from 'react-router-dom';
import BackButton from '../BackButton';
import { useToast } from '../../context/ToastContext';

const GRADE_OPTIONS = [
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5',
  'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'
];
const SECTION_OPTIONS = ['A', 'B', 'C', 'D', 'E'];

const inputCls =
  'w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]';

const AddClass = () => {
  const [name, setName] = useState('');
  const [section, setSection] = useState('');
  const [teacher_id, setTeacherId] = useState('');
  const [teachers, setTeachers] = useState([]);

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    api.get('/teacher/teachers')
      .then((res) => setTeachers(Array.isArray(res.data) ? res.data : res.data.teachers || []))
      .catch((err) => console.log(err));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    api.post('/class/create', { name, section, teacher_id })
      .then((res) => {
        if (res.data.created) {
          toast.success('Class created.');
          navigate('/dashboard/classes');
        } else {
          toast.error('Creation failed');
        }
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Error creating class.');
      });
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard/classes" />
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">Add Class</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 space-y-4">
        <div>
          <label htmlFor="cls-name" className="block text-sm font-medium text-[var(--color-text)] mb-1">Grade / Class Name</label>
          <select id="cls-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required>
            <option value="">Select Grade</option>
            {GRADE_OPTIONS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cls-section" className="block text-sm font-medium text-[var(--color-text)] mb-1">Section</label>
          <select id="cls-section" className={inputCls} value={section} onChange={(e) => setSection(e.target.value)} required>
            <option value="">Select Section</option>
            {SECTION_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cls-teacher" className="block text-sm font-medium text-[var(--color-text)] mb-1">Teacher In-Charge</label>
          <select id="cls-teacher" className={inputCls} value={teacher_id} onChange={(e) => setTeacherId(e.target.value)} required>
            <option value="">Select Teacher</option>
            {teachers.map((t) => (
              <option key={t._id} value={t._id}>{t.username}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="w-full min-h-[48px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold rounded-[6px] transition-colors">
          Create Class
        </button>
      </form>
    </div>
  );
};

export default AddClass;
