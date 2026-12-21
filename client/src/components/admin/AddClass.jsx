import React, { useState, useEffect } from 'react';
import api from '../../api';
import { useNavigate } from 'react-router-dom';
import BackButton from '../BackButton';
import { useToast } from '../../context/ToastContext';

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
      .catch((err) => console.log(err));
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard/classes" />
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">Add Class</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 space-y-4">
        <div>
          <label htmlFor="cls-name" className="block text-sm font-medium text-[var(--color-text)] mb-1">Class Name</label>
          <input id="cls-name" type="text" placeholder="e.g. Grade 10" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="cls-section" className="block text-sm font-medium text-[var(--color-text)] mb-1">Section</label>
          <input id="cls-section" type="text" placeholder="e.g. A" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" onChange={(e) => setSection(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="cls-teacher" className="block text-sm font-medium text-[var(--color-text)] mb-1">Teacher In-Charge</label>
          <select id="cls-teacher" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" onChange={(e) => setTeacherId(e.target.value)} required>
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
