import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  BsEye, BsEyeSlash, BsArrowLeft, BsMortarboard,
  BsPersonWorkspace, BsShield, BsExclamationCircle,
  BsInfoCircle, BsBuilding, BsClock, BsTelephone
} from 'react-icons/bs';
import { useAuth } from '../context/AuthContext';
import { schoolContent } from '../content/schoolContent';
import AuthLayout from './editorial/AuthLayout';
import campusImg from '../assets/school/campus.jpg';
import libraryImg from '../assets/school/library.jpg';
import eventsImg from '../assets/school/events.jpg';

const ROLE_META = {
  student: {
    label: 'Student',
    heading: 'Student Sign In',
    subtitle: 'View your timetable, attendance, homework, exam results, and fee dues.',
    identifierLabel: 'Roll Number or Username',
    identifierPlaceholder: 'Enter your roll number or username',
    photo: libraryImg,
    photoAlt: 'Sunlit school library and reading room',
    caption: 'Check today’s timetable, attendance summary, homework, and term results in one place.',
    Icon: BsMortarboard
  },
  teacher: {
    label: 'Teacher',
    heading: 'Teacher Sign In',
    subtitle: 'Take daily attendance, enter marks, post homework, and send class notices.',
    identifierLabel: 'Username',
    identifierPlaceholder: 'Enter your teacher username',
    photo: campusImg,
    photoAlt: 'School campus courtyard and main building',
    caption: 'Manage your assigned classes, daily attendance, marks entry, and parent notices.',
    Icon: BsPersonWorkspace
  },
  admin: {
    label: 'Admin',
    heading: 'Admin Sign In',
    subtitle: 'Manage students, teachers, classes, exams, fees, and school settings.',
    identifierLabel: 'Username',
    identifierPlaceholder: 'Enter your admin username',
    photo: eventsImg,
    photoAlt: 'School auditorium and courtyard stage',
    caption: 'Oversee admissions, academic records, timetables, examinations, and office settings.',
    Icon: BsShield
  }
};

const PUBLIC_ROLE_KEYS = ['student', 'teacher'];

const Login = () => {
  const { role = 'student' } = useParams();
  const activeRole = ROLE_META[role] ? role : 'student';
  const meta = ROLE_META[activeRole];
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPopup, setShowForgotPopup] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await login(username.trim(), password, activeRole);

      if (user?.role === 'admin') {
        navigate('/dashboard');
      } else if (user?.role === 'student') {
        navigate('/student/dashboard');
      } else if (user?.role === 'teacher') {
        navigate('/teacher/dashboard');
      } else {
        setError('Sign in failed. Please check your credentials and try again.');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Unable to sign in. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      photo={meta.photo}
      photoAlt={meta.photoAlt}
      photoCaption={meta.caption}
      backTo="/"
      backLabel="Back to home"
    >
      {/* Role tabs (only shown for public Student & Teacher portals — Admin URL stays private) */}
      {activeRole !== 'admin' && (
        <div
          className="grid grid-cols-2 gap-1.5 p-1 mb-7 rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)]"
          role="tablist"
          aria-label="Choose account type"
        >
          {PUBLIC_ROLE_KEYS.map((key) => {
            const item = ROLE_META[key];
            const isActive = key === activeRole;
            const Icon = item.Icon;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setError('');
                  navigate(`/login/${key}`, { replace: true });
                }}
                className={`min-h-[44px] px-2 rounded-[5px] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  isActive
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <Icon aria-hidden="true" className="hidden sm:inline shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
          {meta.heading}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
          {meta.subtitle}
        </p>
      </div>

      {/* Form */}
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-[6px] bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5] text-sm"
          >
            <BsExclamationCircle className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="login-username"
            className="block text-sm font-medium text-[var(--color-text)] mb-1.5"
          >
            {meta.identifierLabel}
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck="false"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={meta.identifierPlaceholder}
            required
            className="w-full min-h-[48px] px-3.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base placeholder:text-[var(--color-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-[#1E3A5F] transition-colors"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowForgotPopup(true)}
              className="text-xs font-medium text-[#1E3A5F] dark:text-[#93C5FD] hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full min-h-[48px] pl-3.5 pr-12 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-base placeholder:text-[var(--color-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-[#1E3A5F] transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-0 top-0 h-[48px] w-12 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] rounded-r-[6px]"
            >
              {showPassword ? <BsEyeSlash size={18} aria-hidden="true" /> : <BsEye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !username.trim() || !password}
          className="w-full min-h-[48px] px-4 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-base transition-colors active:scale-[0.99]"
        >
          {submitting ? 'Signing in...' : `Sign in as ${meta.label}`}
        </button>
      </form>

      {/* Mobile back link */}
      <div className="mt-6 pt-5 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
        >
          <BsArrowLeft aria-hidden="true" /> Back to school home
        </Link>
        <Link
          to="/portal"
          className="text-[var(--color-muted)] hover:text-[var(--color-text)] hover:underline"
        >
          All portal options
        </Link>
      </div>

      {/* Forgot Password Popup */}
      {showForgotPopup && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-forgot-title"
        >
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 max-w-sm w-full shadow-xl space-y-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FEF3C7] dark:bg-[#3A2E14] text-[#D98A16] flex items-center justify-center">
              <BsInfoCircle size={24} aria-hidden="true" />
            </div>
            <h2 id="login-forgot-title" className="text-xl font-bold text-[var(--color-text)]">
              Meet the Admin Office
            </h2>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              Please meet the <strong>School Admin Office</strong> to reset your password securely.
            </p>
            <div className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 text-xs text-[var(--color-text)] space-y-1.5 text-left">
              <p className="flex items-center gap-2"><BsBuilding className="text-[#D98A16] shrink-0" aria-hidden="true" /> {schoolContent.name}</p>
              <p className="flex items-center gap-2"><BsClock className="text-[#D98A16] shrink-0" aria-hidden="true" /> {schoolContent.officeHours}</p>
              <p className="flex items-center gap-2"><BsTelephone className="text-[#D98A16] shrink-0" aria-hidden="true" /> {schoolContent.phone}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowForgotPopup(false)}
              className="w-full min-h-[44px] rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold text-sm"
            >
              Okay, Got It
            </button>
          </div>
        </div>
      )}
    </AuthLayout>
  );
};

export default Login;
