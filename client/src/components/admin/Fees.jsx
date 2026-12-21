import React, { useEffect, useState, useCallback } from 'react';
import api from '../../api';
import BackButton from '../BackButton';

const Fees = () => {
    const [structures, setStructures] = useState([]);
    const [students, setStudents] = useState([]);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [studentFees, setStudentFees] = useState(null);
    const [structForm, setStructForm] = useState({ name: '', grade: '', amount: '', dueDate: '', description: '' });
    const [payForm, setPayForm] = useState({ feeStructure_id: '', amountPaid: '', method: 'Cash', referenceNote: '' });
    const [feedback, setFeedback] = useState('');

    const loadAll = useCallback(async () => {
        const [st, su] = await Promise.all([api.get('/fee/structure'), api.get('/student/students')]);
        setStructures(st.data);
        setStudents(Array.isArray(su.data) ? su.data : su.data.students || []);
    }, []);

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
            setFeedback('Fee structure created.');
            loadAll();
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Failed to create fee structure.');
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
            setFeedback(`Payment recorded! Receipt: ${res.data.payment.receiptNumber}`);
            loadStudentFees(selectedStudentId);
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Failed to record payment.');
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
        <div className="space-y-6 text-gray-100">
            <div className="flex items-center gap-4">
                <BackButton to="/dashboard" />
                <h1 className="text-3xl font-bold text-white">Fees & Payments (Manual Entry)</h1>
            </div>

            {feedback && <div className="p-3 rounded-lg bg-blue-900/40 border border-blue-500/40 text-blue-200 text-sm">{feedback}</div>}

            {/* Create Fee Structure */}
            <form onSubmit={handleCreateStructure} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <input className="bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Fee Name (e.g. Tuition Term 1)" value={structForm.name} onChange={(e) => setStructForm({ ...structForm, name: e.target.value })} required />
                <input className="bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Grade (e.g. 10)" value={structForm.grade} onChange={(e) => setStructForm({ ...structForm, grade: e.target.value })} required />
                <input type="number" min="1" className="bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Amount (INR)" value={structForm.amount} onChange={(e) => setStructForm({ ...structForm, amount: e.target.value })} required />
                <input type="date" className="bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm" value={structForm.dueDate} onChange={(e) => setStructForm({ ...structForm, dueDate: e.target.value })} required />
                <button type="submit" className="bg-blue-600 hover:bg-blue-500 rounded-lg py-2 font-bold text-sm">Add Structure</button>
            </form>

            {/* Student Dues & Record Payment */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-4">
                <h2 className="text-xl font-bold text-white">Student Dues & Receipts</h2>
                <select className="w-full max-w-md bg-gray-900 border border-gray-600 rounded px-3 py-2 text-sm" value={selectedStudentId} onChange={(e) => loadStudentFees(e.target.value)}>
                    <option value="">-- Select Student --</option>
                    {students.map((s) => <option key={s._id} value={s._id}>{s.username} ({s.roll}) - Grade {s.grade}</option>)}
                </select>

                {studentFees && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="bg-gray-900 p-4 rounded-xl border border-gray-700"><p className="text-xs text-gray-400">Total Due</p><p className="text-2xl font-bold">₹{studentFees.summary.totalDue}</p></div>
                            <div className="bg-green-950/40 p-4 rounded-xl border border-green-700/40"><p className="text-xs text-green-400">Total Paid</p><p className="text-2xl font-bold text-green-300">₹{studentFees.summary.totalPaid}</p></div>
                            <div className="bg-amber-950/40 p-4 rounded-xl border border-amber-700/40"><p className="text-xs text-amber-400">Balance</p><p className="text-2xl font-bold text-amber-300">₹{studentFees.summary.balance}</p></div>
                        </div>

                        <form onSubmit={handleRecordPayment} className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-gray-900 p-4 rounded-xl border border-gray-700">
                            <select className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" value={payForm.feeStructure_id} onChange={(e) => setPayForm({ ...payForm, feeStructure_id: e.target.value })} required>
                                <option value="">Select Fee</option>
                                {studentFees.structures.map((st) => <option key={st._id} value={st._id}>{st.name} (₹{st.amount})</option>)}
                            </select>
                            <input type="number" min="1" className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Amount Paid" value={payForm.amountPaid} onChange={(e) => setPayForm({ ...payForm, amountPaid: e.target.value })} required />
                            <select className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                                <option value="Cash">Cash</option>
                                <option value="Bank Transfer">Bank Transfer</option>
                                <option value="Cheque">Cheque</option>
                                <option value="UPI">UPI</option>
                            </select>
                            <input className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm" placeholder="Ref / Note" value={payForm.referenceNote} onChange={(e) => setPayForm({ ...payForm, referenceNote: e.target.value })} />
                            <button type="submit" className="bg-green-600 hover:bg-green-500 rounded-lg py-2 font-bold text-sm">Record Payment</button>
                        </form>

                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-gray-900 text-gray-400 text-xs uppercase"><tr><th className="p-3">Receipt</th><th className="p-3">Fee</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Date</th><th className="p-3">PDF</th></tr></thead>
                                <tbody className="divide-y divide-gray-700">
                                    {studentFees.payments.map((p) => (
                                        <tr key={p._id}>
                                            <td className="p-3 font-mono text-blue-300">{p.receiptNumber}</td>
                                            <td className="p-3">{p.feeStructure_id?.name || '-'}</td>
                                            <td className="p-3 font-bold">₹{p.amountPaid}</td>
                                            <td className="p-3">{p.method}</td>
                                            <td className="p-3 text-gray-400">{new Date(p.paymentDate).toLocaleDateString()}</td>
                                            <td className="p-3"><button onClick={() => downloadReceipt(p._id, p.receiptNumber)} className="text-blue-400 hover:underline text-xs">Download</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-3">All Fee Structures</h2>
                <div className="space-y-2 text-sm">
                    {structures.map((s) => (
                        <div key={s._id} className="bg-gray-900 border border-gray-700 rounded-lg p-3 flex justify-between">
                            <span><b>{s.name}</b> — Grade {s.grade} (Due: {new Date(s.dueDate).toLocaleDateString()})</span>
                            <span className="font-bold text-green-300">₹{s.amount}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Fees;
