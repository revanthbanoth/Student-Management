import React, { useEffect, useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { BsPrinter } from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import BackButton from './BackButton';

const getLetterGrade = (pct) => {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
};

const StudentMarks = () => {
  const [marks, setMarks] = useState([]);
  const [student, setStudent] = useState(null);
  const [settings, setSettings] = useState(null);
  const { user } = useAuth();
  const reportRef = useRef();

  useEffect(() => {
    const studentId = user?.id;
    if (!studentId) return;
    api.get(`/academic/marks/${studentId}`).then((res) => setMarks(res.data)).catch(() => {});
    api.get(`/student/student/${studentId}`).then((res) => setStudent(res.data)).catch(() => {});
    api.get('/settings').then((res) => setSettings(res.data)).catch(() => {});
  }, [user?.id]);

  const handlePrint = useReactToPrint({
    contentRef: reportRef,
    documentTitle: `ReportCard_${student?.roll || 'Student'}`
  });

  const totalScore = marks.reduce((sum, m) => sum + Number(m.score || 0), 0);
  const totalMax = marks.reduce((sum, m) => sum + Number(m.max_score || 100), 0);
  const overallPct = totalMax > 0 ? Number(((totalScore / totalMax) * 100).toFixed(1)) : 0;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] px-4 py-6 md:p-8 text-[var(--color-text)]">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-[var(--color-border)] print:hidden">
          <div className="flex items-center gap-3">
            <BackButton to="/student/dashboard" label="Back" />
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">My Academic Results</h1>
          </div>
          {marks.length > 0 && (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-5 rounded-[6px] font-semibold text-sm"
            >
              <BsPrinter aria-hidden="true" /> Print Report Card
            </button>
          )}
        </div>

        <div
          ref={reportRef}
          className="bg-[var(--color-surface)] print:bg-white print:text-black p-6 md:p-8 rounded-[8px] border border-[var(--color-border)] print:border-black space-y-6"
        >
          <div className="text-center border-b border-[var(--color-border)] print:border-black pb-4">
            <h2 className="text-2xl font-bold">{settings?.schoolName || 'Campus Nexus High School'}</h2>
            {settings?.address && <p className="text-sm text-[var(--color-muted)] print:text-black">{settings.address}</p>}
            <p className="text-sm font-semibold mt-2 uppercase tracking-wider">Student Report Card</p>
          </div>

          {student && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div><span className="text-[var(--color-muted)] print:text-black">Name:</span> <strong>{student.username}</strong></div>
              <div><span className="text-[var(--color-muted)] print:text-black">Roll No:</span> <strong className="tabular-nums">{student.roll}</strong></div>
              <div><span className="text-[var(--color-muted)] print:text-black">Class:</span> <strong>{student.grade} – {student.section || '-'}</strong></div>
            </div>
          )}

          {marks.length > 0 ? (
            <>
              <div className="overflow-x-auto rounded-[6px] border border-[var(--color-border)] print:border-black">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-[var(--color-paper)] print:bg-gray-200 text-[var(--color-muted)] print:text-black uppercase text-xs border-b border-[var(--color-border)] print:border-black">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Subject</th>
                      <th className="py-3 px-4 font-semibold">Exam Type</th>
                      <th className="py-3 px-4 font-semibold">Score</th>
                      <th className="py-3 px-4 font-semibold">%</th>
                      <th className="py-3 px-4 font-semibold">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)] print:divide-black">
                    {marks.map((mark) => {
                      const pct = mark.max_score > 0 ? Number(((mark.score / mark.max_score) * 100).toFixed(1)) : 0;
                      return (
                        <tr key={mark._id}>
                          <td className="py-3 px-4 font-medium">{mark.subject}</td>
                          <td className="py-3 px-4">{mark.exam_type}</td>
                          <td className="py-3 px-4 font-semibold tabular-nums">{mark.score} / {mark.max_score}</td>
                          <td className="py-3 px-4 tabular-nums">{pct}%</td>
                          <td className="py-3 px-4 font-bold">{getLetterGrade(pct)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap justify-end gap-6 text-sm font-bold pt-2 border-t border-[var(--color-border)] print:border-black tabular-nums">
                <span>Total: {totalScore} / {totalMax}</span>
                <span>Overall: {overallPct}%</span>
                <span>Grade: {getLetterGrade(overallPct)}</span>
              </div>
            </>
          ) : (
            <p className="text-center p-10 text-[var(--color-muted)] text-sm">No marks recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentMarks;
