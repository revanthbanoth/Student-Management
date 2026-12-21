import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BsEye, BsEyeSlash, BsArrowLeft, BsCheckCircle, BsExclamationCircle } from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import AuthLayout from './editorial/AuthLayout';
import campusImg from '../assets/school/campus.jpg';

const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const { user, checkSession } = useAuth();
  const navigate = useNavigate();

  const homePath =
    user?.role === 'admin' ? '/dashboard' : user?.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    setSubmitting(true);

    try {
      const res = await api.post('/auth/change-password', { currentPassword, newPassword });
      setMsg({ type: 'success', text: res.data.message });
      await checkSession();
      setTimeout(() => navigate(homePath), 800);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update password. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      photo={campusImg}
      photoAlt="School campus courtyard and main building"
      photoCaption="Keeping your password private protects your personal records, attendance, and school notices."
      backTo={homePath}
      backLabel="Back to portal"
    >
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Change Password
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
          {user?.mustChangePassword
            ? 'For your security, please set a new password before continuing to the portal.'
            : 'Update your account password using your current password below.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {user?.mustChangePassword && !msg.text && (
          <div className="p-3.5 rounded-[6px] bg-[#FFFBEB] dark:bg-[#3A2E14] border border-[#FCD34D] dark:border-[#92400E] text-[#92400E] dark:text-[#FCD34D] text-sm">
            First-time sign in: please create your own password now.
          </div>
        )}

        {msg.text && (
          <div
            role={msg.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-2.5 p-3.5 rounded-[6px] border text-sm ${
              msg.type === 'success'
                ? 'bg-[#ECFDF5] dark:bg-[#132E24] border-[#A7F3D0] dark:border-[#065F46] text-[#065F46] dark:text-[#6EE7B7]'
                : 'bg-[#FEF2F2] dark:bg-[#3A1E1E] border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5]'
            }`}
          >
            {msg.type === 'success'
              ? <BsCheckCircle className="mt-0.5 shrink-0" aria-hidden="true" />
              : <BsExclamationCircle className="mt-0.5 shrink-0" aria-hidden="true" />}
            <span>{msg.text}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="current-password"
            className="block text-sm font-medium text-[var(--color-text)] mb-1.5"
          >
            Current Password
          </label>
          <div className="relative">
            <input
              id="current-password"
              type={showCurrent ? 'text' : 'password'}
              autoComplete="current-password"
              required
              placeholder="Enter your current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full min-h-[48px] pl-3.5 pr-12 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base placeholder:text-[var(--color-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-[#1E3A5F]"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((v) => !v)}
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              className="absolute right-0 top-0 h-[48px] w-12 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)] rounded-r-[6px]"
            >
              {showCurrent ? <BsEyeSlash size={18} aria-hidden="true" /> : <BsEye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="new-password"
            className="block text-sm font-medium text-[var(--color-text)] mb-1.5"
          >
            New Password
          </label>
          <div className="relative">
            <input
              id="new-password"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={6}
              required
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[48px] pl-3.5 pr-12 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base placeholder:text-[var(--color-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-[#1E3A5F]"
            />
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              className="absolute right-0 top-0 h-[48px] w-12 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)] rounded-r-[6px]"
            >
              {showNew ? <BsEyeSlash size={18} aria-hidden="true" /> : <BsEye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !currentPassword || newPassword.length < 6}
          className="w-full min-h-[48px] px-4 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-base transition-colors"
        >
          {submitting ? 'Updating password...' : 'Update Password'}
        </button>
      </form>

      {!user?.mustChangePassword && (
        <div className="mt-6 pt-5 border-t border-[var(--color-border)] text-sm">
          <Link
            to={homePath}
            className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
          >
            <BsArrowLeft aria-hidden="true" /> Back to portal
          </Link>
        </div>
      )}
    </AuthLayout>
  );
};

export default ChangePassword;
