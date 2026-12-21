import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { BsEye, BsEyeSlash, BsArrowLeft, BsCheckCircle, BsExclamationCircle } from 'react-icons/bs';
import api from '../api';
import AuthLayout from './editorial/AuthLayout';
import campusImg from '../assets/school/campus.jpg';

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const role = params.get('role') || 'student';

  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    setSubmitting(true);

    try {
      const res = await api.post('/auth/reset-password', { token, role, newPassword });
      setMsg({ type: 'success', text: res.data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Password reset failed. Please request a new link.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      photo={campusImg}
      photoAlt="School campus courtyard and main building"
      photoCaption="Choose a strong new password you have not used before for your school account."
      backTo={`/login/${role}`}
      backLabel="Back to sign in"
    >
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Set New Password
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
          Enter a new password with at least 6 characters to finish resetting your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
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
            htmlFor="reset-new-password"
            className="block text-sm font-medium text-[var(--color-text)] mb-1.5"
          >
            New Password
          </label>
          <div className="relative">
            <input
              id="reset-new-password"
              type={showPassword ? 'text' : 'password'}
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
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-0 top-0 h-[48px] w-12 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)] rounded-r-[6px]"
            >
              {showPassword ? <BsEyeSlash size={18} aria-hidden="true" /> : <BsEye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || newPassword.length < 6}
          className="w-full min-h-[48px] px-4 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-base transition-colors"
        >
          {submitting ? 'Updating password...' : 'Save New Password'}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[var(--color-border)] text-sm">
        <Link
          to={`/login/${role}`}
          className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
        >
          <BsArrowLeft aria-hidden="true" /> Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
