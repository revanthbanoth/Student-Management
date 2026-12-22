import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BsEye, BsEyeSlash, BsKey } from 'react-icons/bs';
import api from '../../api';
import BackButton from '../BackButton';
import { useToast } from '../../context/ToastContext';

const inputCls =
  'w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]';

const AddTeacher = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [contact, setContact] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetting, setResetting] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      api.get(`/teacher/teacher/${id}`)
        .then((res) => {
          const teacher = res.data;
          setUsername(teacher.username);
          setEmail(teacher.email);
          setSubject(teacher.subject);
          setContact(teacher.contact);
        })
        .catch((err) => console.log(err));
    }
  }, [id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (id) {
      api.put(`/teacher/teacher/${id}`, { username, email, subject, contact })
        .then((res) => {
          if (res.data.updated) {
            toast.success('Teacher updated.');
            navigate('/dashboard/teachers');
          } else {
            toast.error('Update failed');
          }
        })
        .catch((err) => toast.error(err.response?.data?.message || 'Update failed'));
    } else {
      api.post('/teacher/register', { username, password, email, subject, contact })
        .then((res) => {
          if (res.data.registered) {
            toast.success('Teacher registered.');
            navigate('/dashboard/teachers');
          } else {
            toast.error('Registration failed');
          }
        })
        .catch((err) => toast.error(err.response?.data?.message || 'Registration failed'));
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
      await api.put(`/teacher/teacher/${id}/reset-password`, { newPassword });
      setNewPassword('');
      toast.success(`Password reset for ${username || 'teacher'}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard/teachers" />
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">{id ? 'Edit Teacher' : 'Add Teacher'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 space-y-4">
        <div>
          <label htmlFor="t-username" className="block text-sm font-medium text-[var(--color-text)] mb-1">Username</label>
          <input id="t-username" type="text" className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        {!id && (
          <div>
            <label htmlFor="t-password" className="block text-sm font-medium text-[var(--color-text)] mb-1">Password</label>
            <input id="t-password" type="password" minLength={6} className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        )}
        <div>
          <label htmlFor="t-email" className="block text-sm font-medium text-[var(--color-text)] mb-1">Email</label>
          <input id="t-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="t-subject" className="block text-sm font-medium text-[var(--color-text)] mb-1">Subject</label>
          <input id="t-subject" type="text" className={inputCls} value={subject} onChange={(e) => setSubject(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="t-contact" className="block text-sm font-medium text-[var(--color-text)] mb-1">Contact</label>
          <input id="t-contact" type="tel" className={inputCls} value={contact} onChange={(e) => setContact(e.target.value)} required />
        </div>
        <button type="submit" className="w-full min-h-[48px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold rounded-[6px] transition-colors">
          {id ? 'Update Teacher' : 'Register Teacher'}
        </button>
      </form>

      {/* Reset Password Section (only when editing) */}
      {id && (
        <form onSubmit={handleResetPassword} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BsKey className="text-[#D98A16]" size={18} aria-hidden="true" />
            <h2 className="text-base font-bold text-[var(--color-text)]">Reset Teacher Password</h2>
          </div>
          <p className="text-xs text-[var(--color-muted)]">
            Set a new password for <strong>{username || 'this teacher'}</strong> if they forgot it.
          </p>
          <div className="relative">
            <label htmlFor="t-reset-pw" className="sr-only">New Password</label>
            <input
              id="t-reset-pw"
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
            className="w-full min-h-[44px] bg-[#D98A16] hover:bg-[#B87310] disabled:opacity-60 text-white font-semibold rounded-[6px] text-sm transition-colors"
          >
            {resetting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AddTeacher;
