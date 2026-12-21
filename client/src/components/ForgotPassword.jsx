import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BsArrowLeft, BsCheckCircle, BsExclamationCircle } from 'react-icons/bs';
import api from '../api';
import AuthLayout from './editorial/AuthLayout';
import libraryImg from '../assets/school/library.jpg';

const ForgotPassword = () => {
  const [identifier, setIdentifier] = useState('');
  const [role, setRole] = useState('student');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSubmitting(true);

    try {
      const res = await api.post('/auth/forgot-password', { identifier: identifier.trim(), role });
      setFeedback({ type: 'success', text: res.data.message });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to process your request right now. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      photo={libraryImg}
      photoAlt="Sunlit school library reading room"
      photoCaption="Enter your school account details and we will send you a link to set a new password."
      backTo={`/login/${role}`}
      backLabel="Back to sign in"
    >
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Forgot Password
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
          Select your role and enter your username, roll number, or registered email address.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {feedback.text && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-2.5 p-3.5 rounded-[6px] border text-sm ${
              feedback.type === 'success'
                ? 'bg-[#ECFDF5] dark:bg-[#132E24] border-[#A7F3D0] dark:border-[#065F46] text-[#065F46] dark:text-[#6EE7B7]'
                : 'bg-[#FEF2F2] dark:bg-[#3A1E1E] border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5]'
            }`}
          >
            {feedback.type === 'success'
              ? <BsCheckCircle className="mt-0.5 shrink-0" aria-hidden="true" />
              : <BsExclamationCircle className="mt-0.5 shrink-0" aria-hidden="true" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="forgot-role"
            className="block text-sm font-medium text-[var(--color-text)] mb-1.5"
          >
            Account Type
          </label>
          <select
            id="forgot-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full min-h-[48px] px-3.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-[#1E3A5F]"
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="forgot-identifier"
            className="block text-sm font-medium text-[var(--color-text)] mb-1.5"
          >
            Username, Roll Number, or Email
          </label>
          <input
            id="forgot-identifier"
            type="text"
            required
            autoCapitalize="none"
            spellCheck="false"
            placeholder="e.g. 2026A001 or name@school.edu"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full min-h-[48px] px-3.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base placeholder:text-[var(--color-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-[#1E3A5F]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !identifier.trim()}
          className="w-full min-h-[48px] px-4 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-base transition-colors"
        >
          {submitting ? 'Sending link...' : 'Send Reset Link'}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          to={`/login/${role}`}
          className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
        >
          <BsArrowLeft aria-hidden="true" /> Back to sign in
        </Link>
        <Link to="/" className="text-[var(--color-muted)] hover:text-[var(--color-text)] hover:underline">
          School home
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
