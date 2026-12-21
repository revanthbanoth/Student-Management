import React from 'react';
import { Link } from 'react-router-dom';
import {
  BsMortarboard, BsPersonWorkspace, BsShield, BsArrowRight, BsArrowLeft
} from 'react-icons/bs';
import AuthLayout from './editorial/AuthLayout';
import campusImg from '../assets/school/campus.jpg';

const PORTAL_OPTIONS = [
  {
    to: '/login/student',
    title: 'Student Portal',
    description: 'Timetable, attendance, homework, exam results, hall tickets, and fee dues.',
    Icon: BsMortarboard
  },
  {
    to: '/login/teacher',
    title: 'Teacher Portal',
    description: 'Assigned classes, daily attendance, marks entry, homework, and notices.',
    Icon: BsPersonWorkspace
  },
  {
    to: '/login/admin',
    title: 'Admin Office',
    description: 'Admissions, staff records, classes, exams, fees, and school settings.',
    Icon: BsShield
  }
];

const ChooseUser = () => {
  return (
    <AuthLayout
      photo={campusImg}
      photoAlt="School campus courtyard and main building"
      photoCaption="Choose your portal below to sign in securely with your school account."
      backTo="/"
      backLabel="Back to school home"
    >
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A4432F] mb-2">
          School Portal
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Sign in to your account
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
          Select whether you are signing in as a student, teacher, or school administrator.
        </p>
      </div>

      <div className="space-y-3">
        {PORTAL_OPTIONS.map(({ to, title, description, Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-4 p-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-paper)] hover:border-[#1E3A5F] hover:bg-[var(--color-surface)] transition-colors min-h-[72px]"
          >
            <div className="w-11 h-11 rounded-[6px] bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
              <Icon size={20} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block font-semibold text-base text-[var(--color-text)]">{title}</span>
              <span className="block text-xs text-[var(--color-muted)] mt-0.5 leading-snug">{description}</span>
            </div>
            <BsArrowRight
              aria-hidden="true"
              className="shrink-0 text-[var(--color-muted)] group-hover:text-[#1E3A5F] dark:group-hover:text-white transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        ))}
      </div>

      <div className="mt-6 pt-5 border-t border-[var(--color-border)] text-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
        >
          <BsArrowLeft aria-hidden="true" /> Back to school home
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ChooseUser;
