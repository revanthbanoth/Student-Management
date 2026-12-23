import React, { useEffect, useState, useCallback } from 'react';
import api from '../../api';
import BackButton from '../BackButton';
import { formatINR } from '../../utils/formatCurrency';

const DEFAULT_GRADES = [
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5',
  'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'
];

const Fees = () => {
  const [structures, setStructures] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentFees, setStudentFees] = useState(null);
  const [structForm, setStructForm] = useState({ name: '', grade: '', amount: '', dueDate: '', description: '' });
  const [payForm, setPayForm] = useState({ feeStructure_id: '', amountPaid: '', method: 'Cash', referenceNote: '' });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [st, su, cl] = await Promise.all([
        api.get('/fee/structure'),
        api.get('/student/students'),
        api.get('/class/classes')
      ]);
      setStructures(st.data);
      setStudents(Array.isArray(su.data) ? su.data : su.data.students || []);
      setClasses(Array.isArray(cl.data) ? cl.data : []);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load fee data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const gradeOptions = [...new Set([...classes.map((c) => c.name).filter(Boolean), ...DEFAULT_GRADES])];

  useEffect(() => { loadAll(); }, [loadAll]);

  const loadStudentFees = async (id) => {
    setSelectedStudentId(id);
    if (!id) { setStudentFees(null); return; }
    const res = await api.get(`/fee/student/${id}`);
    setStudentFees(res.data);
  };

  const handleCreateStructure = async (e) => {
    e.preventDefault();
    try {
      await api.post('/fee/structure', { ...structForm, amount: Number(structForm.amount) });
      setStructForm({ name: '', grade: '', amount: '', dueDate: '', description: '' });
      setFeedback({ type: 'success', text: 'Fee structure created.' });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create fee structure.' });
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/fee/payment', {
        student_id: selectedStudentId,
        feeStructure_id: payForm.feeStructure_id,
        amountPaid: Number(payForm.amountPaid),
        method: payForm.method,
        referenceNote: payForm.referenceNote
      });
      setPayForm({ feeStructure_id: '', amountPaid: '', method: 'Cash', referenceNote: '' });
      setFeedback({ type: 'success', text: `Payment recorded. Receipt: ${res.data.payment.receiptNumber}` });
      loadStudentFees(selectedStudentId);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to record payment.' });
    }
  };

  const downloadReceipt = async (paymentId, receiptNumber) => {
    const res = await api.get(`/fee/receipt/${paymentId}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receiptNumber}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">Fees & Receipts</h1>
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

      {/* Create Fee Structure */}
      <form onSubmit={handleCreateStructure} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <input className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" placeholder="Fee Name (e.g. Tuition Term 1)" value={structForm.name} onChange={(e) => setStructForm({ ...structForm, name: e.target.value })} required />
        <select aria-label="Grade" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={structForm.grade} onChange={(e) => setStructForm({ ...structForm, grade: e.target.value })} required>
          <option value="">Select Grade</option>
          {gradeOptions.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <input type="number" min="1" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" placeholder="Amount (INR)" value={structForm.amount} onChange={(e) => setStructForm({ ...structForm, amount: e.target.value })} required />
        <input type="date" aria-label="Due Date" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={structForm.dueDate} onChange={(e) => setStructForm({ ...structForm, dueDate: e.target.value })} required />
        <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white rounded-[6px] font-semibold text-sm">Add Structure</button>
      </form>

      {/* Student Dues & Record Payment */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5 space-y-4">
        <h2 className="text-base font-bold text-[var(--color-text)]">Student Dues & Manual Payment Entry</h2>
        <select aria-label="Select Student" className="w-full max-w-md min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={selectedStudentId} onChange={(e) => loadStudentFees(e.target.value)}>
          <option value="">-- Select Student --</option>
          {students.map((s) => {
            const g = String(s.grade || '').trim();
            const gradeText = /^grade\s+/i.test(g) ? g : `Grade ${g}`;
            return <option key={s._id} value={s._id}>{s.username} ({s.roll}) - {gradeText}</option>;
          })}
        </select>

        {studentFees && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[var(--color-paper)] p-4 rounded-[6px] border border-[var(--color-border)]">
                <p className="text-xs font-medium text-[var(--color-muted)]">Total Due</p>
                <p className="text-2xl font-bold tabular-nums text-[var(--color-text)] mt-1">{formatINR(studentFees.summary.totalDue)}</p>
              </div>
              <div className="bg-[#ECFDF5] dark:bg-[#132E24] p-4 rounded-[6px] border border-[#A7F3D0] dark:border-[#065F46]">
                <p className="text-xs font-medium text-[#15803D] dark:text-[#6EE7B7]">Total Paid</p>
                <p className="text-2xl font-bold tabular-nums text-[#15803D] dark:text-[#6EE7B7] mt-1">{formatINR(studentFees.summary.totalPaid)}</p>
              </div>
              <div className="bg-[#FFFBEB] dark:bg-[#3A2E14] p-4 rounded-[6px] border border-[#FCD34D] dark:border-[#92400E]">
                <p className="text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">Balance</p>
                <p className="text-2xl font-bold tabular-nums text-[#92400E] dark:text-[#FCD34D] mt-1">{formatINR(studentFees.summary.balance)}</p>
              </div>
            </div>

            <form onSubmit={handleRecordPayment} className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-[var(--color-paper)] p-4 rounded-[6px] border border-[var(--color-border)]">
              <select aria-label="Select Fee" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={payForm.feeStructure_id} onChange={(e) => setPayForm({ ...payForm, feeStructure_id: e.target.value })} required>
                <option value="">Select Fee</option>
                {studentFees.structures.map((st) => <option key={st._id} value={st._id}>{st.name} ({formatINR(st.amount)})</option>)}
              </select>
              <input type="number" min="1" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" placeholder="Amount Paid" value={payForm.amountPaid} onChange={(e) => setPayForm({ ...payForm, amountPaid: e.target.value })} required />
              <select aria-label="Payment Method" className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
                <option value="UPI">UPI</option>
              </select>
              <input className="min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)]" placeholder="Ref / Note" value={payForm.referenceNote} onChange={(e) => setPayForm({ ...payForm, referenceNote: e.target.value })} />
              <button type="submit" className="min-h-[44px] bg-[#15803D] hover:bg-[#166534] text-white rounded-[6px] font-semibold text-sm">Record Payment</button>
            </form>

            <div className="overflow-x-auto border border-[var(--color-border)] rounded-[6px]">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] text-xs uppercase border-b border-[var(--color-border)]">
                  <tr>
                    <th className="p-3 font-semibold">Receipt</th>
                    <th className="p-3 font-semibold">Fee</th>
                    <th className="p-3 font-semibold">Amount</th>
                    <th className="p-3 font-semibold">Method</th>
                    <th className="p-3 font-semibold">Date</th>
                    <th className="p-3 font-semibold">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {studentFees.payments.map((p) => (
                    <tr key={p._id}>
                      <td className="p-3 font-mono text-[#1E3A5F] dark:text-[#93C5FD]">{p.receiptNumber}</td>
                      <td className="p-3 text-[var(--color-text)]">{p.feeStructure_id?.name || '-'}</td>
                      <td className="p-3 font-semibold tabular-nums text-[var(--color-text)]">{formatINR(p.amountPaid)}</td>
                      <td className="p-3 text-[var(--color-muted)]">{p.method}</td>
                      <td className="p-3 text-[var(--color-muted)] tabular-nums">{new Date(p.paymentDate).toLocaleDateString()}</td>
                      <td className="p-3">
                        <button type="button" onClick={() => downloadReceipt(p._id, p.receiptNumber)} className="text-[#1E3A5F] dark:text-[#93C5FD] hover:underline font-medium text-xs">Download</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-5">
        <h2 className="text-base font-bold text-[var(--color-text)] mb-3">All Fee Structures</h2>
        {loading ? (
          <p className="text-sm text-[var(--color-muted)] py-4">Loading fee structures...</p>
        ) : loadError ? (
          <div className="text-sm text-[#A4432F] dark:text-[#FCA5A5] py-4 flex items-center justify-between gap-3">
            <span>{loadError}</span>
            <button type="button" onClick={loadAll} className="min-h-[36px] px-3.5 rounded-[6px] bg-[#1E3A5F] text-white text-xs font-semibold">Retry</button>
          </div>
        ) : structures.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)] py-4">No fee structures created yet.</p>
        ) : (
          <div className="space-y-2 text-sm">
            {structures.map((s) => {
              const g = String(s.grade || '').trim();
              const gradeText = /^grade\s+/i.test(g) ? g : `Grade ${g}`;
              return (
                <div key={s._id} className="bg-[var(--color-paper)] border border-[var(--color-border)] rounded-[6px] p-3 flex flex-wrap justify-between gap-2">
                  <span className="text-[var(--color-text)]">
                    <strong>{s.name}</strong> — {gradeText} <span className="text-[var(--color-muted)]">(Due: {new Date(s.dueDate).toLocaleDateString()})</span>
                  </span>
                  <span className="font-bold tabular-nums text-[#15803D] dark:text-[#6EE7B7]">{formatINR(s.amount)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Fees;
