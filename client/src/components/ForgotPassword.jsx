import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BsArrowLeft, BsBuilding, BsTelephone, BsClock, BsInfoCircle } from 'react-icons/bs';
import AuthLayout from './editorial/AuthLayout';
import api from '../api';
import { schoolContent } from '../content/schoolContent';
import libraryImg from '../assets/school/library.jpg';

const ForgotPassword = () => {
  const [role, setRole] = useState('student');
  const [identifier, setIdentifier] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [error, setError] = useState('');
  const [showPopup, setShowPopup] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', {
        identifier: identifier.trim(),
        role
      });
      setResultMessage(
        res.data?.message ||
          'If a matching account with an email exists, a password reset link has been sent.'
      );
      setShowPopup(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process your request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      photo={libraryImg}
      photoAlt="Sunlit school library reading room"
      photoCaption="For account security, password resets are handled directly by the school Admin Office."
      backTo={`/login/${role}`}
      backLabel="Back to sign in"
    >
      {/* Popup Modal */}
      {showPopup && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-popup-title"
        >
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 max-w-sm w-full shadow-xl space-y-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FEF3C7] dark:bg-[#3A2E14] text-[#D98A16] flex items-center justify-center">
              <BsInfoCircle size={24} aria-hidden="true" />
            </div>
            <h2 id="forgot-popup-title" className="text-xl font-bold text-[var(--color-text)]">
              Check Email or Meet Admin Office
            </h2>
            <p className="text-sm text-[var(--color-text)] leading-relaxed">
              {resultMessage}
            </p>
            <p className="text-xs text-[var(--color-muted)] leading-relaxed">
              No email on file? Please visit or contact the <strong>School Admin Office</strong> to reset your{' '}
              {role} password.
            </p>
            <div className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 text-xs text-[var(--color-text)] space-y-1.5 text-left">
              <p className="flex items-center gap-2"><BsBuilding className="text-[#D98A16] shrink-0" aria-hidden="true" /> {schoolContent.name}</p>
              <p className="flex items-center gap-2"><BsClock className="text-[#D98A16] shrink-0" aria-hidden="true" /> {schoolContent.officeHours}</p>
              <p className="flex items-center gap-2"><BsTelephone className="text-[#D98A16] shrink-0" aria-hidden="true" /> {schoolContent.phone}</p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPopup(false)}
                className="w-full min-h-[44px] rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold text-sm"
              >
                Okay, Got It
              </button>
              <Link
                to={`/login/${role}`}
                className="w-full min-h-[40px] inline-flex items-center justify-center rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)] text-[var(--color-text)] font-medium text-sm"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Forgot Password
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
          Enter your account details below to see how to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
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
            className="w-full min-h-[48px] px-3.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="forgot-identifier"
            className="block text-sm font-medium text-[var(--color-text)] mb-1.5"
          >
            Username or Roll Number
          </label>
          <input
            id="forgot-identifier"
            type="text"
            required
            autoCapitalize="none"
            spellCheck="false"
            placeholder="e.g. 532 or your username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full min-h-[48px] px-3.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base placeholder:text-[var(--color-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          />
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-[6px] bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] text-sm text-[#991B1B] dark:text-[#FCA5A5]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] px-4 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 text-white font-semibold text-base transition-colors"
        >
          {submitting ? 'Submitting...' : 'Request Password Reset'}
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
