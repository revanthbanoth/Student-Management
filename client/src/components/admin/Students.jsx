import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BsPlus, BsPencilSquare, BsTrash, BsKeyFill, BsUpload, BsDownload, BsThreeDotsVertical } from 'react-icons/bs';
import ConfirmDialog from '../ui/ConfirmDialog';
import api from '../../api';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [importOpen, setImportOpen] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const [importMsg, setImportMsg] = useState('');
  const [issuedCredentials, setIssuedCredentials] = useState([]);

  const [resetModal, setResetModal] = useState({ open: false, student: null, newPassword: '' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, student: null });
  const [openMenuId, setOpenMenuId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search.trim()) params.search = search.trim();
      if (grade) params.grade = grade;
      if (section) params.section = section;
      if (status) params.status = status;

      const res = await api.get('/student/students', { params });
      setStudents(res.data.students || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, grade, section, status]);

  useEffect(() => {
    api.get('/class/classes').then((res) => setClasses(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const confirmDeleteStudent = async () => {
    const target = deleteDialog.student;
    if (!target) return;
    setDeleteDialog({ open: false, student: null });
    try {
      await api.delete(`/student/student/${target._id}`);
      setFeedback({ type: 'success', text: `Deleted ${target.username}.` });
      fetchStudents();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error deleting student.' });
    }
  };

  const handleExport = async (format) => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (grade) params.grade = grade;
      if (section) params.section = section;
      if (status) params.status = status;

      const res = await api.get(`/student/export/${format}`, { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', format === 'excel' ? 'students.xlsx' : 'students.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setFeedback({ type: 'error', text: 'Export failed.' });
    }
  };

  const handleDownloadSampleCsv = () => {
    const headers = ['username', 'roll', 'grade', 'section', 'gender', 'password', 'contact', 'email', 'address'];
    const sampleRows = [
      ['Sample Student 1', '101', 'Grade 10', 'A', 'Male', '', '9876543210', 'student1@school.edu', 'Campus Road'],
      ['Sample Student 2', '102', 'Grade 10', 'B', 'Female', '', '9876543211', 'student2@school.edu', 'Main Street']
    ];
    const csv = [headers, ...sampleRows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'students_sample_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportMsg('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/student/import/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImportPreview(res.data);
    } catch (err) {
      setImportMsg(err.response?.data?.message || 'Failed to preview file.');
    }
  };

  const handleCommitImport = async () => {
    if (!importPreview?.validRows?.length) return;
    try {
      const res = await api.post('/student/import/commit', { rows: importPreview.validRows });
      setImportMsg(`Imported ${res.data.imported} student(s). Skipped: ${res.data.skipped.length}.`);
      setIssuedCredentials(res.data.issuedCredentials || []);
      setImportPreview(null);
      fetchStudents();
    } catch (err) {
      setImportMsg(err.response?.data?.message || 'Import failed.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/student/student/${resetModal.student._id}/reset-password`, {
        newPassword: resetModal.newPassword
      });
      setFeedback({ type: 'success', text: `Password reset for ${resetModal.student.username}.` });
      setResetModal({ open: false, student: null, newPassword: '' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Password reset failed.' });
    }
  };

  const uniqueGrades = [...new Set([
    ...classes.map((c) => c.name).filter(Boolean),
    ...students.map((s) => s.grade).filter(Boolean)
  ])].sort();
  const uniqueSections = [...new Set([
    ...classes.filter((c) => !grade || c.name === grade).map((c) => c.section).filter(Boolean),
    ...students.filter((s) => !grade || s.grade === grade).map((s) => s.section).filter(Boolean),
    'A', 'B', 'C', 'D'
  ])].sort();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Students Directory</h1>
          <p className="text-xs text-[var(--color-muted)] tabular-nums">{total} active student(s)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setImportOpen(true)} className="inline-flex items-center gap-2 min-h-[40px] bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[var(--color-paper)] text-[var(--color-text)] px-3.5 rounded-[6px] text-sm font-medium">
            <BsUpload aria-hidden="true" /> Import
          </button>
          <button type="button" onClick={() => handleExport('excel')} className="inline-flex items-center gap-2 min-h-[40px] bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[var(--color-paper)] text-[var(--color-text)] px-3.5 rounded-[6px] text-sm font-medium">
            <BsDownload aria-hidden="true" /> Excel
          </button>
          <button type="button" onClick={() => handleExport('pdf')} className="inline-flex items-center gap-2 min-h-[40px] bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[var(--color-paper)] text-[var(--color-text)] px-3.5 rounded-[6px] text-sm font-medium">
            <BsDownload aria-hidden="true" /> PDF
          </button>
          <Link to="/dashboard/add-student" className="inline-flex items-center gap-1.5 min-h-[40px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-4 rounded-[6px] text-sm font-semibold">
            <BsPlus size={20} aria-hidden="true" /> Add Student
          </Link>
        </div>
      </div>

      {feedback.text && (
        <div className={`p-3 rounded-[6px] border text-sm ${
          feedback.type === 'error'
            ? 'bg-[#FEF2F2] dark:bg-[#3A1E1E] border-[#FECACA] dark:border-[#7F1D1D] text-[#A4432F] dark:text-[#FCA5A5]'
            : 'bg-[#ECFDF5] dark:bg-[#132E24] border-[#A7F3D0] dark:border-[#065F46] text-[#15803D] dark:text-[#6EE7B7]'
        }`}>
          {feedback.text}
        </div>
      )}

      {/* Filters */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          aria-label="Search students"
          className="lg:col-span-2 min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] placeholder:text-[var(--color-muted)]/70"
          placeholder="Search name, roll, admission no, email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select aria-label="Filter by grade" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={grade} onChange={(e) => { setGrade(e.target.value); setSection(''); setPage(1); }}>
          <option value="">All Grades</option>
          {uniqueGrades.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select aria-label="Filter by section" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={section} onChange={(e) => { setSection(e.target.value); setPage(1); }}>
          <option value="">All Sections</option>
          {uniqueSections.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by status" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Graduated">Graduated</option>
          <option value="Transferred">Transferred</option>
        </select>
      </div>

      {/* Desktop & Tablet Table */}
      <div className="hidden md:block bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Roll</th>
              <th className="px-5 py-3.5 font-semibold">Name</th>
              <th className="px-5 py-3.5 font-semibold">Class</th>
              <th className="px-5 py-3.5 font-semibold">Gender</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {loading ? (
              <tr><td colSpan="6" className="p-8 text-center text-[var(--color-muted)]">Loading students...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-[var(--color-muted)]">No students match your filters.</td></tr>
            ) : (
              students.map((s) => (
                <tr key={s._id} className="hover:bg-[var(--color-paper)]/60">
                  <td className="px-5 py-3.5 font-mono text-[var(--color-muted)] tabular-nums">{s.roll}</td>
                  <td className="px-5 py-3.5 font-semibold text-[var(--color-text)]">{s.username}</td>
                  <td className="px-5 py-3.5 text-[var(--color-text)] whitespace-nowrap">{s.grade} - {s.section || '-'}</td>
                  <td className="px-5 py-3.5 text-[var(--color-muted)]">{s.gender}</td>
                  <td className="px-5 py-3.5 text-xs">
                    <span className="px-2 py-1 rounded-[4px] font-medium bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]">
                      {s.status || 'Active'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/dashboard/edit-student/${s._id}`}
                        className="text-[#1E3A5F] dark:text-[#93C5FD] hover:bg-[var(--color-paper)] p-1.5 rounded-[5px]"
                        title="Edit"
                        aria-label={`Edit ${s.username}`}
                      >
                        <BsPencilSquare size={17} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setResetModal({ open: true, student: s, newPassword: '' })}
                        className="text-[#D98A16] hover:bg-[var(--color-paper)] p-1.5 rounded-[5px]"
                        title="Reset password"
                        aria-label={`Reset password for ${s.username}`}
                      >
                        <BsKeyFill size={17} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteDialog({ open: true, student: s })}
                        className="text-[#A4432F] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1E1E] p-1.5 rounded-[5px]"
                        title="Delete"
                        aria-label={`Delete ${s.username}`}
                      >
                        <BsTrash size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards with compact action menu */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <p className="p-6 text-center text-sm text-[var(--color-muted)] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px]">
            Loading students...
          </p>
        ) : students.length === 0 ? (
          <p className="p-6 text-center text-sm text-[var(--color-muted)] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px]">
            No students match your filters.
          </p>
        ) : (
          students.map((s) => {
            const isMenuOpen = openMenuId === s._id;
            return (
              <div
                key={s._id}
                className="relative bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-base text-[var(--color-text)] truncate">{s.username}</p>
                    <p className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5">
                      Roll <span className="font-mono">{s.roll}</span> · {s.grade} - {s.section || '-'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-[4px] text-[11px] font-semibold bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7]">
                      {s.status || 'Active'}
                    </span>
                    <button
                      type="button"
                      aria-label={`Actions for ${s.username}`}
                      aria-expanded={isMenuOpen}
                      onClick={() => setOpenMenuId(isMenuOpen ? null : s._id)}
                      className="w-10 h-10 rounded-[6px] flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-paper)]"
                    >
                      <BsThreeDotsVertical size={17} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {isMenuOpen && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--color-border)]">
                    <Link
                      to={`/dashboard/edit-student/${s._id}`}
                      onClick={() => setOpenMenuId(null)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)] text-xs font-semibold text-[#1E3A5F] dark:text-[#93C5FD]"
                    >
                      <BsPencilSquare aria-hidden="true" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        setResetModal({ open: true, student: s, newPassword: '' });
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)] text-xs font-semibold text-[#D98A16]"
                    >
                      <BsKeyFill aria-hidden="true" /> Reset password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        setDeleteDialog({ open: true, student: s });
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[6px] bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] text-xs font-semibold text-[#A4432F] dark:text-[#FCA5A5]"
                    >
                      <BsTrash aria-hidden="true" /> Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        title="Delete Student"
        message={
          deleteDialog.student
            ? `Delete ${deleteDialog.student.username}? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={confirmDeleteStudent}
        onCancel={() => setDeleteDialog({ open: false, student: null })}
      />

      {/* Pagination */}
      <div className="flex justify-between items-center text-sm text-[var(--color-muted)]">
        <span className="tabular-nums">Page {page} of {totalPages}</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="min-h-[40px] px-4 rounded-[6px] bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] disabled:opacity-40">Prev</button>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="min-h-[40px] px-4 rounded-[6px] bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] disabled:opacity-40">Next</button>
        </div>
      </div>

      {/* Import Modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-lg">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-[var(--color-text)]">Import Students (CSV / Excel)</h3>
              <button type="button" aria-label="Close modal" onClick={() => { setImportOpen(false); setImportPreview(null); setImportMsg(''); }} className="text-2xl text-[var(--color-muted)] hover:text-[var(--color-text)] w-9 h-9">&times;</button>
            </div>
            <p className="text-xs text-[var(--color-muted)]">
              Required columns: <code>username</code>, <code>roll</code>, <code>grade</code>, <code>section</code>, <code>gender</code> (Male/Female/Other). Optional: <code>password</code> (leave blank to auto-generate a unique temporary password required to be changed on first login), <code>contact</code>, <code>email</code>, <code>address</code>.
            </p>

            {/* Sample format box */}
            <div className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--color-text)]">Sample Format (example rows)</span>
                <button
                  type="button"
                  onClick={handleDownloadSampleCsv}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[6px] bg-[#1E3A5F] hover:bg-[#162C49] text-white text-xs font-semibold"
                >
                  <BsDownload aria-hidden="true" /> Download Sample CSV
                </button>
              </div>
              <div className="overflow-x-auto border border-[var(--color-border)] rounded-[4px] bg-[var(--color-surface)]">
                <table className="min-w-full text-left text-[11px] whitespace-nowrap">
                  <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] border-b border-[var(--color-border)]">
                    <tr>
                      <th className="px-2.5 py-1.5 font-semibold">username *</th>
                      <th className="px-2.5 py-1.5 font-semibold">roll *</th>
                      <th className="px-2.5 py-1.5 font-semibold">grade *</th>
                      <th className="px-2.5 py-1.5 font-semibold">section *</th>
                      <th className="px-2.5 py-1.5 font-semibold">gender *</th>
                      <th className="px-2.5 py-1.5 font-semibold">password</th>
                      <th className="px-2.5 py-1.5 font-semibold">contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)] text-[var(--color-text)]">
                    <tr>
                      <td className="px-2.5 py-1.5">Sample Student 1</td>
                      <td className="px-2.5 py-1.5 font-mono">101</td>
                      <td className="px-2.5 py-1.5">Grade 10</td>
                      <td className="px-2.5 py-1.5">A</td>
                      <td className="px-2.5 py-1.5">Male</td>
                      <td className="px-2.5 py-1.5 font-mono text-[var(--color-muted)]">(auto)</td>
                      <td className="px-2.5 py-1.5 tabular-nums">9876543210</td>
                    </tr>
                    <tr>
                      <td className="px-2.5 py-1.5">Sample Student 2</td>
                      <td className="px-2.5 py-1.5 font-mono">102</td>
                      <td className="px-2.5 py-1.5">Grade 10</td>
                      <td className="px-2.5 py-1.5">B</td>
                      <td className="px-2.5 py-1.5">Female</td>
                      <td className="px-2.5 py-1.5 font-mono text-[var(--color-muted)]">(auto)</td>
                      <td className="px-2.5 py-1.5 tabular-nums">9876543211</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <input type="file" accept=".csv,.xlsx,.xls" onChange={handleImportFile} className="w-full bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-2 text-sm text-[var(--color-text)]" />
            {importMsg && <p className="text-sm text-[#1E3A5F] dark:text-[#93C5FD]">{importMsg}</p>}
            {issuedCredentials.length > 0 && (
              <div className="bg-[#FFFBEB] dark:bg-[#3A2E14] border border-[#FCD34D] dark:border-[#92400E] rounded-[6px] p-3 space-y-2 text-xs">
                <p className="font-semibold text-[#92400E] dark:text-[#FCD34D]">
                  One-time temporary credentials (save now — not stored in plaintext):
                </p>
                <div className="max-h-32 overflow-y-auto space-y-1 font-mono text-[var(--color-text)]">
                  {issuedCredentials.map((cred) => (
                    <div key={cred.roll}>{cred.username} (Roll {cred.roll}): <strong>{cred.temporaryPassword}</strong></div>
                  ))}
                </div>
              </div>
            )}
            {importPreview && (
              <div className="space-y-3">
                <p className="text-sm text-[var(--color-text)] tabular-nums">
                  Total: <strong>{importPreview.totalRows}</strong> · Valid: <strong className="text-[#15803D]">{importPreview.validCount}</strong> · Errors: <strong className="text-[#A4432F]">{importPreview.errorCount}</strong>
                </p>
                {importPreview.errors?.length > 0 && (
                  <div className="bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] rounded-[6px] p-3 max-h-36 overflow-y-auto text-xs text-[#A4432F] dark:text-[#FCA5A5] space-y-1">
                    {importPreview.errors.map((err, i) => <div key={i}>Row {err.row} ({err.roll || 'no roll'}): {err.error}</div>)}
                  </div>
                )}
                {importPreview.validCount > 0 && (
                  <button type="button" onClick={handleCommitImport} className="min-h-[44px] bg-[#15803D] hover:bg-[#166534] text-white px-5 rounded-[6px] font-semibold text-sm">
                    Confirm Import ({importPreview.validCount} Valid Rows)
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleResetPassword} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 max-w-sm w-full space-y-4 shadow-lg">
            <h3 className="text-lg font-bold text-[var(--color-text)]">Reset Password: {resetModal.student?.username}</h3>
            <input
              type="password"
              minLength={6}
              required
              placeholder="New password (min 6 chars)"
              className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]"
              value={resetModal.newPassword}
              onChange={(e) => setResetModal((prev) => ({ ...prev, newPassword: e.target.value }))}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetModal({ open: false, student: null, newPassword: '' })} className="min-h-[40px] px-4 rounded-[6px] bg-[var(--color-paper)] border border-[var(--color-border)] text-[var(--color-text)] text-sm font-medium">Cancel</button>
              <button type="submit" className="min-h-[40px] px-4 rounded-[6px] bg-[#C98A1B] hover:bg-[#B07714] text-white text-sm font-semibold">Reset</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Students;
