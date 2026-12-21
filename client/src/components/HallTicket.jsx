import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BsPrinter, BsArrowLeft } from 'react-icons/bs';
import { useReactToPrint } from 'react-to-print';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';

const HallTicket = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [exam, setExam] = useState(null);
  const [student, setStudent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [error, setError] = useState('');
  const componentRef = useRef();

  useEffect(() => {
    const studentId = user?.id;
    if (!studentId) {
      setError('Please log in as a student to view your hall ticket.');
      return;
    }

    api.get(`/exam/hallticket/${examId}/student/${studentId}`)
      .then((res) => setExam(res.data.exam))
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load hall ticket.');
      });

    api.get(`/student/student/${studentId}`).then((res) => setStudent(res.data)).catch((err) => console.error(err));
    api.get('/settings').then((res) => setSettings(res.data)).catch(() => {});
    api.get('/subject').then((res) => setSubjects(res.data)).catch(() => {});
  }, [examId, user?.id]);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `HallTicket_${student?.roll || 'Student'}`
  });

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center p-6 text-center">
        <div className="bg-[var(--color-surface)] border border-[#FECACA] dark:border-[#7F1D1D] rounded-[8px] p-8 max-w-md space-y-4">
          <h2 className="text-xl font-bold text-[#A4432F] dark:text-[#FCA5A5]">Hall Ticket Unavailable</h2>
          <p className="text-sm text-[var(--color-muted)]">{error}</p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-5 rounded-[6px] font-semibold text-sm"
          >
            <BsArrowLeft aria-hidden="true" /> Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!exam || !student) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center text-[var(--color-muted)] text-sm">
        Loading Hall Ticket...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] px-4 py-6 md:p-8">
      <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center print:hidden">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-sm font-medium"
        >
          <BsArrowLeft aria-hidden="true" /> Back
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-5 rounded-[6px] font-semibold text-sm"
        >
          <BsPrinter aria-hidden="true" /> Print Hall Ticket
        </button>
      </div>

      {/* Printable A4 black-on-white Hall Ticket */}
      <div className="overflow-x-auto flex justify-center">
        <div
          ref={componentRef}
          className="bg-white text-black w-[210mm] min-h-[297mm] p-10 border border-black relative overflow-hidden print:w-full print:border-0"
        >
          {/* Header */}
          <div className="border-b-2 border-black pb-4 mb-8 text-center">
            <div className="flex items-center justify-center gap-4 mb-2">
              <img src={settings?.logoUrl || logo} alt="School logo" className="h-16 w-16 object-contain grayscale" />
              <div>
                <h1 className="text-2xl font-bold uppercase tracking-wide">{settings?.schoolName || 'Campus Nexus High School'}</h1>
                <p className="text-xs font-medium mt-0.5">{settings?.subtitle || 'Academic Portal'}</p>
                <p className="text-xs">{settings?.address || 'Campus Road, City – 500001'}</p>
              </div>
            </div>
            <h2 className="text-lg font-bold uppercase mt-4 bg-black text-white inline-block px-6 py-1">
              Hall Ticket
            </h2>
            <p className="mt-2 text-base font-bold">{exam.title}</p>
          </div>

          {/* Student Info Grid */}
          <div className="flex justify-between items-start border border-black p-4 mb-8">
            <div className="space-y-2.5 flex-1 text-sm">
              <div className="flex">
                <span className="font-bold w-32">Student Name:</span>
                <span className="uppercase">{student.username}</span>
              </div>
              <div className="flex">
                <span className="font-bold w-32">Roll Number:</span>
                <span className="font-mono font-bold tabular-nums">{student.roll}</span>
              </div>
              <div className="flex">
                <span className="font-bold w-32">Class / Section:</span>
                <span>{student.grade} – {student.section || 'A'}</span>
              </div>
              <div className="flex">
                <span className="font-bold w-32">Exam Centre:</span>
                <span>{settings?.examCentre || 'Main Campus, Block B'}</span>
              </div>
            </div>

            <div className="w-28 h-36 border border-black flex items-center justify-center text-[11px] text-center ml-4 overflow-hidden shrink-0">
              {student.photoUrl ? (
                <img src={student.photoUrl} alt={student.username} className="w-full h-full object-cover" />
              ) : (
                <span>Affix Recent<br />Passport Photo</span>
              )}
            </div>
          </div>

          {/* Exam Timetable */}
          <div className="mb-8">
            <h3 className="font-bold text-base mb-2 border-l-4 border-black pl-2">Examination Schedule</h3>
            <table className="w-full border-collapse border border-black text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black px-3 py-2 text-left">Date</th>
                  <th className="border border-black px-3 py-2 text-left">Time</th>
                  <th className="border border-black px-3 py-2 text-left">Code</th>
                  <th className="border border-black px-3 py-2 text-left">Subject</th>
                  <th className="border border-black px-3 py-2 text-center w-28">Invigilator</th>
                </tr>
              </thead>
              <tbody>
                {exam.timetable.map((t, idx) => {
                  const matchedSub = subjects.find((s) => s.name?.toLowerCase() === t.subject?.toLowerCase());
                  return (
                    <tr key={idx}>
                      <td className="border border-black px-3 py-2.5 font-semibold tabular-nums">{new Date(t.date).toLocaleDateString()}</td>
                      <td className="border border-black px-3 py-2.5 tabular-nums">{t.time}</td>
                      <td className="border border-black px-3 py-2.5 text-center font-mono">{matchedSub?.code || `${100 + idx}`}</td>
                      <td className="border border-black px-3 py-2.5 uppercase">{t.subject}</td>
                      <td className="border border-black px-3 py-2.5"></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Instructions */}
          <div className="mb-12">
            <h3 className="font-bold text-sm mb-2">Instructions to Candidates:</h3>
            <ul className="list-disc list-inside text-xs space-y-1 leading-relaxed">
              <li>Candidates must present this Hall Ticket and a valid ID proof for verification at the entrance.</li>
              <li>Candidates should report to the exam centre at least 30 minutes before the scheduled time.</li>
              <li>Electronic gadgets, smartwatches, and programmable calculators are strictly prohibited.</li>
              <li>No candidate will be allowed to leave the examination hall before half of the duration is completed.</li>
            </ul>
          </div>

          {/* Signatures */}
          <div className="flex justify-between items-end mt-20">
            <div className="text-center">
              <div className="w-40 border-b border-black mb-1"></div>
              <p className="font-bold text-xs">Student Signature</p>
            </div>
            <div className="text-center">
              <div className="w-44 border-b border-black mb-1"></div>
              <p className="font-bold text-xs">Controller of Examinations</p>
            </div>
          </div>

          <div className="absolute bottom-4 left-10 right-10 text-center text-[10px] text-gray-600 border-t border-black pt-2">
            Generated by Campus Nexus School Portal on {new Date().toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HallTicket;
