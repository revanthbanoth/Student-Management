import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BsEye, BsEyeSlash, BsKey } from 'react-icons/bs';
import BackButton from '../BackButton';
import api from '../../api';
import { useToast } from '../../context/ToastContext';

const DEFAULT_GRADES = [
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5',
  'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'
];
const DEFAULT_SECTIONS = ['A', 'B', 'C', 'D'];

const inputCls =
  'w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]';
const labelCls = 'block text-xs font-medium text-[var(--color-muted)] mb-1';

const AddStudent = () => {
  const [form, setForm] = useState({
    username: '',
    roll: '',
    password: '',
    class_id: '',
    grade: '',
    section: '',
    gender: '',
    admissionNumber: '',
    dateOfBirth: '',
    email: '',
    contact: '',
    address: '',
    guardianName: '',
    guardianPhone: '',
    guardianRelation: '',
    status: 'Active'
  });
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetting, setResetting] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();

  useEffect(() => {
    api.get('/class/classes')
      .then((res) => setClasses(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (id) {
      api.get(`/student/student/${id}`)
        .then((res) => {
          const s = res.data;
          setForm({
            username: s.username || '',
            roll: s.roll || '',
            password: '',
            class_id: s.class_id?._id || s.class_id || '',
            grade: s.grade || '',
            section: s.section || '',
            gender: s.gender || '',
            admissionNumber: s.admissionNumber || '',
            dateOfBirth: s.dateOfBirth ? new Date(s.dateOfBirth).toISOString().slice(0, 10) : '',
            email: s.email || '',
            contact: s.contact || '',
            address: s.address || '',
            guardianName: s.guardian?.name || '',
            guardianPhone: s.guardian?.phone || '',
            guardianRelation: s.guardian?.relation || '',
            status: s.status || 'Active'
          });
        })
        .catch((err) => console.error(err));
    }
  }, [id]);

  // Combine grades from existing classes + standard Grade 1–10 fallback
  const gradeOptions = useMemo(() => {
    const set = new Set([...classes.map((c) => c.name).filter(Boolean), ...DEFAULT_GRADES]);
    if (form.grade) set.add(form.grade);
    return Array.from(set);
  }, [classes, form.grade]);

  // Combine sections from matching grade's classes + standard A–D fallback
  const sectionOptions = useMemo(() => {
    const matching = classes
      .filter((c) => !form.grade || c.name === form.grade)
      .map((c) => c.section)
      .filter(Boolean);
    const set = new Set([...matching, ...DEFAULT_SECTIONS]);
    if (form.section) set.add(form.section);
    return Array.from(set).sort();
  }, [classes, form.grade, form.section]);

  const handleClassSelect = (classId) => {
    const matched = classes.find((c) => c._id === classId);
    if (matched) {
      setForm((prev) => ({ ...prev, class_id: matched._id, grade: matched.name, section: matched.section }));
    } else {
      setForm((prev) => ({ ...prev, class_id: '' }));
    }
  };

  const handleGradeChange = (newGrade) => {
    const matched = classes.find((c) => c.name === newGrade && c.section === form.section);
    setForm((prev) => ({
      ...prev,
      grade: newGrade,
      class_id: matched ? matched._id : ''
    }));
  };

  const handleSectionChange = (newSection) => {
    const matched = classes.find((c) => c.name === form.grade && c.section === newSection);
    setForm((prev) => ({
      ...prev,
      section: newSection,
      class_id: matched ? matched._id : ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      username: form.username,
      roll: form.roll,
      grade: form.grade,
      section: form.section,
      gender: form.gender,
      class_id: form.class_id || null,
      admissionNumber: form.admissionNumber ? form.admissionNumber.trim() : undefined,
      dateOfBirth: form.dateOfBirth || null,
      email: form.email,
      contact: form.contact,
      address: form.address,
      status: form.status,
      guardian: {
        name: form.guardianName,
        phone: form.guardianPhone,
        relation: form.guardianRelation
      }
    };

    try {
      if (id) {
        const res = await api.put(`/student/student/${id}`, payload);
        if (res.data.updated) navigate('/dashboard/students');
      } else {
        const res = await api.post('/student/register', { ...payload, password: form.password });
        if (res.data.registered) navigate('/dashboard/students');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save student.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    setResetting(true);
    try {
      await api.put(`/student/student/${id}/reset-password`, { newPassword });
      setNewPassword('');
      toast.success(`Password reset for ${form.username || 'student'}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setResetting(false);
    }
  };

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard/students" />
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
          {id ? 'Edit Student Profile' : 'Register New Student'}
        </h1>
      </div>

      <div className="bg-[var(--color-surface)] p-6 rounded-[8px] border border-[var(--color-border)]">
        {error && (
          <div className="mb-4 p-3 rounded-[6px] bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] text-[#A4432F] dark:text-[#FCA5A5] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="st-username" className={labelCls}>Username *</label>
            <input id="st-username" className={inputCls} value={form.username} onChange={setField('username')} required />
          </div>
          <div>
            <label htmlFor="st-roll" className={labelCls}>Roll No *</label>
            <input id="st-roll" className={inputCls} value={form.roll} onChange={setField('roll')} required />
          </div>
          {!id && (
            <div>
              <label htmlFor="st-password" className={labelCls}>Password *</label>
              <input id="st-password" type="password" minLength={6} className={inputCls} value={form.password} onChange={setField('password')} required />
            </div>
          )}
          <div>
            <label htmlFor="st-class" className={labelCls}>Assign Existing Class</label>
            <select id="st-class" className={inputCls} value={form.class_id} onChange={(e) => handleClassSelect(e.target.value)}>
              <option value="">-- Optional Class Link --</option>
              {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="st-grade" className={labelCls}>Grade *</label>
            <select
              id="st-grade"
              className={inputCls}
              value={form.grade}
              onChange={(e) => handleGradeChange(e.target.value)}
              required
            >
              <option value="">Select Grade</option>
              {gradeOptions.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="st-section" className={labelCls}>Section *</label>
            <select
              id="st-section"
              className={inputCls}
              value={form.section}
              onChange={(e) => handleSectionChange(e.target.value)}
              required
            >
              <option value="">Select Section</option>
              {sectionOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="st-gender" className={labelCls}>Gender *</label>
            <select id="st-gender" className={inputCls} value={form.gender} onChange={setField('gender')} required>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="st-status" className={labelCls}>Status</label>
            <select id="st-status" className={inputCls} value={form.status} onChange={setField('status')}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Graduated">Graduated</option>
              <option value="Transferred">Transferred</option>
            </select>
          </div>
          <div>
            <label htmlFor="st-adm" className={labelCls}>
              Admission No {!id && '(Auto-generated)'}
            </label>
            <input
              id="st-adm"
              className={`${inputCls} ${!id ? 'bg-[var(--color-paper)] text-[var(--color-muted)] cursor-not-allowed' : ''}`}
              value={form.admissionNumber}
              onChange={setField('admissionNumber')}
              readOnly={!id}
              placeholder={!id ? `Auto-generated (e.g. ADM-${new Date().getFullYear()}-0001)` : ''}
            />
          </div>
          <div>
            <label htmlFor="st-dob" className={labelCls}>Date of Birth</label>
            <input id="st-dob" type="date" className={inputCls} value={form.dateOfBirth} onChange={setField('dateOfBirth')} />
          </div>
          <div>
            <label htmlFor="st-email" className={labelCls}>Email</label>
            <input id="st-email" type="email" className={inputCls} value={form.email} onChange={setField('email')} />
          </div>
          <div>
            <label htmlFor="st-contact" className={labelCls}>Contact Phone</label>
            <input id="st-contact" type="tel" className={inputCls} value={form.contact} onChange={setField('contact')} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="st-address" className={labelCls}>Address</label>
            <input id="st-address" className={inputCls} value={form.address} onChange={setField('address')} />
          </div>
          <div>
            <label htmlFor="st-gname" className={labelCls}>Guardian Name</label>
            <input id="st-gname" className={inputCls} value={form.guardianName} onChange={setField('guardianName')} />
          </div>
          <div>
            <label htmlFor="st-gphone" className={labelCls}>Guardian Phone</label>
            <input id="st-gphone" type="tel" className={inputCls} value={form.guardianPhone} onChange={setField('guardianPhone')} />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="st-grel" className={labelCls}>Guardian Relation</label>
            <input id="st-grel" className={inputCls} placeholder="Father / Mother / Guardian" value={form.guardianRelation} onChange={setField('guardianRelation')} />
          </div>

          <button type="submit" className="md:col-span-2 mt-2 min-h-[48px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold rounded-[6px] transition-colors">
            {id ? 'Update Student' : 'Register Student'}
          </button>
        </form>
      </div>

      {/* Reset Password Section (only when editing) */}
      {id && (
        <form onSubmit={handleResetPassword} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BsKey className="text-[#D98A16]" size={18} aria-hidden="true" />
            <h2 className="text-base font-bold text-[var(--color-text)]">Reset Student Password</h2>
          </div>
          <p className="text-xs text-[var(--color-muted)]">
            Set a new password for <strong>{form.username || 'this student'}</strong> if they forgot it.
          </p>
          <div className="relative">
            <label htmlFor="st-reset-pw" className="sr-only">New Password</label>
            <input
              id="st-reset-pw"
              type={showNewPassword ? 'text' : 'password'}
              minLength={6}
              required
              placeholder="Enter new password (min 6 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={`${inputCls} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((v) => !v)}
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
              className="absolute right-0 top-0 h-[44px] w-11 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)]"
            >
              {showNewPassword ? <BsEyeSlash size={16} aria-hidden="true" /> : <BsEye size={16} aria-hidden="true" />}
            </button>
          </div>
          <button
            type="submit"
            disabled={resetting || newPassword.length < 6}
            className="min-h-[44px] px-6 bg-[#D98A16] hover:bg-[#B87310] disabled:opacity-60 text-white font-semibold rounded-[6px] text-sm transition-colors"
          >
            {resetting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AddStudent;
