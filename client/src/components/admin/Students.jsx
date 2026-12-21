import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BsPlusCircle, BsPencilSquare, BsTrash, BsKeyFill, BsUpload, BsDownload } from 'react-icons/bs';
import BackButton from '../BackButton';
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

    const [resetModal, setResetModal] = useState({ open: false, student: null, newPassword: '' });
    const [feedback, setFeedback] = useState('');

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

    const handleDelete = async (id) => {
        if (!window.confirm('Archive this student?')) return;
        try {
            await api.delete(`/student/student/${id}`);
            setFeedback('Student archived.');
            fetchStudents();
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Error archiving student.');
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
            setFeedback('Export failed.');
        }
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
            setFeedback(`Password reset for ${resetModal.student.username}.`);
            setResetModal({ open: false, student: null, newPassword: '' });
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Password reset failed.');
        }
    };

    const uniqueGrades = [...new Set(classes.map((c) => c.name))].sort();
    const uniqueSections = [...new Set(classes.filter((c) => !grade || c.name === grade).map((c) => c.section))].sort();

    return (
        <div className="space-y-6 text-gray-100">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                    <BackButton to="/dashboard" />
                    <div>
                        <h1 className="text-3xl font-extrabold text-white">Students Directory</h1>
                        <p className="text-xs text-gray-400">{total} active student(s)</p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button onClick={() => setImportOpen(true)} className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm font-bold">
                        <BsUpload /> Import CSV/Excel
                    </button>
                    <button onClick={() => handleExport('excel')} className="flex items-center gap-2 bg-green-700 hover:bg-green-600 px-4 py-2 rounded-lg text-sm font-bold">
                        <BsDownload /> Excel
                    </button>
                    <button onClick={() => handleExport('pdf')} className="flex items-center gap-2 bg-red-700 hover:bg-red-600 px-4 py-2 rounded-lg text-sm font-bold">
                        <BsDownload /> PDF
                    </button>
                    <Link to="/dashboard/add-student" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-5 py-2 rounded-lg text-sm font-bold">
                        <BsPlusCircle /> Add Student
                    </Link>
                </div>
            </div>

            {feedback && <div className="p-3 rounded-lg bg-blue-900/40 border border-blue-500/40 text-blue-200 text-sm">{feedback}</div>}

            {/* Filters */}
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                <input
                    className="md:col-span-2 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="Search name, roll, admission no, email..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
                <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" value={grade} onChange={(e) => { setGrade(e.target.value); setSection(''); setPage(1); }}>
                    <option value="">All Grades</option>
                    {uniqueGrades.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" value={section} onChange={(e) => { setSection(e.target.value); setPage(1); }}>
                    <option value="">All Sections</option>
                    {uniqueSections.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Transferred">Transferred</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-900 text-blue-300 uppercase text-xs">
                        <tr>
                            <th className="px-6 py-4">Roll</th>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Class</th>
                            <th className="px-6 py-4">Gender</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {loading ? (
                            <tr><td colSpan="6" className="p-8 text-center text-gray-400">Loading students...</td></tr>
                        ) : students.length === 0 ? (
                            <tr><td colSpan="6" className="p-8 text-center text-gray-500">No students match your filters.</td></tr>
                        ) : (
                            students.map((s) => (
                                <tr key={s._id} className="hover:bg-gray-700/40">
                                    <td className="px-6 py-4 font-mono text-gray-300">{s.roll}</td>
                                    <td className="px-6 py-4 font-bold text-white">{s.username}</td>
                                    <td className="px-6 py-4 text-blue-200">{s.grade} - {s.section || '-'}</td>
                                    <td className="px-6 py-4 text-gray-300">{s.gender}</td>
                                    <td className="px-6 py-4 text-xs"><span className="px-2 py-1 rounded-full bg-green-900/40 text-green-300">{s.status || 'Active'}</span></td>
                                    <td className="px-6 py-4 flex gap-3">
                                        <Link to={`/dashboard/edit-student/${s._id}`} className="text-blue-400 hover:text-white" title="Edit"><BsPencilSquare size={18} /></Link>
                                        <button onClick={() => setResetModal({ open: true, student: s, newPassword: '' })} className="text-amber-400 hover:text-white" title="Reset Password"><BsKeyFill size={18} /></button>
                                        <button onClick={() => handleDelete(s._id)} className="text-red-400 hover:text-white" title="Archive"><BsTrash size={18} /></button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center text-sm text-gray-400">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                    <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-4 py-1.5 rounded bg-gray-800 border border-gray-700 disabled:opacity-40">Prev</button>
                    <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-4 py-1.5 rounded bg-gray-800 border border-gray-700 disabled:opacity-40">Next</button>
                </div>
            </div>

            {/* Import Modal */}
            {importOpen && (
                <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
                    <div className="bg-gray-800 border border-gray-600 rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-white">Import Students (CSV / Excel)</h3>
                            <button onClick={() => { setImportOpen(false); setImportPreview(null); setImportMsg(''); }} className="text-2xl text-gray-400 hover:text-white">&times;</button>
                        </div>
                        <p className="text-xs text-gray-400">Required columns: <code>username</code>, <code>roll</code>, <code>grade</code>, <code>section</code>, <code>gender</code> (Male/Female/Other). Optional: <code>password</code>, <code>contact</code>, <code>email</code>, <code>address</code>.</p>
                        <input type="file" accept=".csv,.xlsx,.xls" onChange={handleImportFile} className="w-full bg-gray-900 border border-gray-600 rounded-lg p-2 text-sm" />
                        {importMsg && <p className="text-sm text-blue-300">{importMsg}</p>}
                        {importPreview && (
                            <div className="space-y-3">
                                <p className="text-sm">Total: <b>{importPreview.totalRows}</b> | Valid: <b className="text-green-400">{importPreview.validCount}</b> | Errors: <b className="text-red-400">{importPreview.errorCount}</b></p>
                                {importPreview.errors?.length > 0 && (
                                    <div className="bg-red-950/60 border border-red-700 rounded-lg p-3 max-h-36 overflow-y-auto text-xs text-red-200 space-y-1">
                                        {importPreview.errors.map((err, i) => <div key={i}>Row {err.row} ({err.roll || 'no roll'}): {err.error}</div>)}
                                    </div>
                                )}
                                {importPreview.validCount > 0 && (
                                    <button onClick={handleCommitImport} className="bg-green-600 hover:bg-green-500 px-5 py-2 rounded-lg font-bold text-sm">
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
                <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
                    <form onSubmit={handleResetPassword} className="bg-gray-800 border border-gray-600 rounded-2xl p-6 max-w-sm w-full space-y-4">
                        <h3 className="text-lg font-bold text-white">Reset Password: {resetModal.student?.username}</h3>
                        <input
                            type="password"
                            minLength={6}
                            required
                            placeholder="New password (min 6 chars)"
                            className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white"
                            value={resetModal.newPassword}
                            onChange={(e) => setResetModal((prev) => ({ ...prev, newPassword: e.target.value }))}
                        />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setResetModal({ open: false, student: null, newPassword: '' })} className="px-4 py-2 rounded-lg bg-gray-700 text-sm">Cancel</button>
                            <button type="submit" className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-sm font-bold">Reset</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Students;
