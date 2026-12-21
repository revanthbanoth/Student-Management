import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import BackButton from './BackButton';

const SUBJECTS = [
  'Telugu', 'Hindi', 'English', 'Mathematics', 'Physics',
  'Chemistry', 'Biology', 'Social Studies', 'Computer Science', 'Environmental Science'
];

const inputCls =
  'min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] px-3 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]';

const AddMarks = () => {
  const { classId } = useParams();
  const [students, setStudents] = useState([]);
  const [className, setClassName] = useState('');
  const [marksData, setMarksData] = useState({});
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [examType, setExamType] = useState('Unit Test');
  const [maxScore, setMaxScore] = useState(100);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [savingAll, setSavingAll] = useState(false);

  useEffect(() => {
    const fetchClassAndStudents = async () => {
      try {
        const classRes = await api.get(`/class/class/${classId}`);
        const cls = classRes.data;
        if (cls && cls.name) {
          setClassName(`${cls.name} (${cls.section})`);
          const studentsRes = await api.get(
            `/student/students/grade/${encodeURIComponent(cls.name)}/section/${encodeURIComponent(cls.section)}`
          );
          setStudents(studentsRes.data);
        }
      } catch (err) {
        setFeedback({ type: 'error', text: err.response?.data?.message || 'Error loading class data.' });
      }
    };
    if (classId) fetchClassAndStudents();
  }, [classId]);

  const handleInputChange = (studentId, value) => {
    setMarksData((prev) => ({ ...prev, [studentId]: value }));
  };

  const handleSaveMark = async (studentId) => {
    const raw = marksData[studentId];
    if (raw === undefined || raw === '') {
      setFeedback({ type: 'error', text: 'Please enter a score first.' });
      return;
    }
    try {
      const score = Number(raw);
      await api.post('/academic/mark', {
        student_id: studentId,
        subject: selectedSubject,
        score,
        max_score: Number(maxScore) || 100,
        exam_type: examType
      });
      await api.post('/notification/send', {
        recipient_role: 'student',
        recipient_id: studentId,
        message: `New marks posted for ${selectedSubject} (${examType}): ${score}/${maxScore}`,
        type: 'result'
      }).catch(() => {});
      setFeedback({ type: 'success', text: 'Mark saved successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving mark.' });
    }
  };

  const handleSaveAll = async () => {
    const entries = Object.entries(marksData)
      .filter(([, value]) => value !== '' && value !== undefined)
      .map(([student_id, value]) => ({ student_id, score: Number(value) }));

    if (entries.length === 0) {
      setFeedback({ type: 'error', text: 'Enter at least one student score before saving all.' });
      return;
    }

    setSavingAll(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/academic/marks/bulk', {
        class_id: classId,
        subject: selectedSubject,
        exam_type: examType,
        max_score: Number(maxScore) || 100,
        entries
      });
      setFeedback({ type: 'success', text: `Saved ${res.data.count} student mark(s) and notified students.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to save all marks.' });
    } finally {
      setSavingAll(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] px-4 py-6 md:p-8 text-[var(--color-text)]">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-3">
            <BackButton to="/teacher/dashboard" label="Back" />
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Marks Entry {className ? `– ${className}` : ''}
            </h1>
          </div>
        </div>

        {feedback.text && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`p-3 rounded-[6px] border text-sm ${
              feedback.type === 'success'
                ? 'bg-[#ECFDF5] dark:bg-[#132E24] text-[#15803D] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#065F46]'
                : 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#A4432F] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#7F1D1D]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="bg-[var(--color-surface)] p-5 rounded-[8px] border border-[var(--color-border)] flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="mk-subject" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Subject</label>
            <select id="mk-subject" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className={inputCls}>
              {SUBJECTS.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="mk-type" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Exam Type</label>
            <select id="mk-type" value={examType} onChange={(e) => setExamType(e.target.value)} className={inputCls}>
              <option value="Unit Test">Unit Test</option>
              <option value="Mid Term">Mid Term</option>
              <option value="Final">Final</option>
            </select>
          </div>
          <div>
            <label htmlFor="mk-max" className="block text-xs font-medium text-[var(--color-muted)] mb-1">Max Score</label>
            <input id="mk-max" type="number" min="1" max="1000" value={maxScore} onChange={(e) => setMaxScore(e.target.value)} className={`${inputCls} w-28 tabular-nums`} />
          </div>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={savingAll}
            className="sm:ml-auto min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] disabled:opacity-50 text-white font-semibold px-6 rounded-[6px] text-sm transition-colors"
          >
            {savingAll ? 'Saving...' : 'Save All Marks'}
          </button>
        </div>

        <div className="bg-[var(--color-surface)] rounded-[8px] border border-[var(--color-border)] overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
              <tr>
                <th className="p-4 font-semibold">Roll</th>
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Score (out of {maxScore})</th>
                <th className="p-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {students.map((student) => (
                <tr key={student._id} className="hover:bg-[var(--color-paper)]/60">
                  <td className="p-4 text-[var(--color-muted)] font-mono tabular-nums">{student.roll}</td>
                  <td className="p-4 font-semibold text-[var(--color-text)]">{student.username}</td>
                  <td className="p-4">
                    <input
                      type="number"
                      min="0"
                      max={maxScore}
                      aria-label={`Score for ${student.username}`}
                      placeholder="Score"
                      value={marksData[student._id] ?? ''}
                      onChange={(e) => handleInputChange(student._id, e.target.value)}
                      className={`${inputCls} w-28 tabular-nums`}
                    />
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => handleSaveMark(student._id)}
                      className="min-h-[40px] bg-[#15803D] hover:bg-[#166534] text-white px-4 rounded-[6px] text-sm font-semibold"
                    >
                      Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {students.length === 0 && (
            <p className="text-center p-8 text-[var(--color-muted)] text-sm">No students found in this section.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddMarks;
