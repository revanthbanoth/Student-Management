import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsCalendarEvent, BsClock, BsPrinter } from 'react-icons/bs';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import BackButton from './BackButton';

const ViewExams = () => {
  const [exams, setExams] = useState([]);
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role || 'student';

  useEffect(() => {
    api.get('/exam/all')
      .then((res) => setExams(res.data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] px-4 py-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
          <BackButton label="Back" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Examination Schedule</h1>
            <p className="text-xs text-[var(--color-muted)]">Upcoming exam dates, timetables, and hall tickets.</p>
          </div>
        </div>

        <div className="space-y-6">
          {exams.map((exam) => (
            <section
              key={exam._id}
              className="bg-[var(--color-surface)] rounded-[8px] p-5 md:p-6 border border-[var(--color-border)] space-y-5"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-[var(--color-border)]">
                <div>
                  <h2 className="text-xl font-bold text-[var(--color-text)]">{exam.title}</h2>
                  <p className="flex items-center gap-1.5 text-sm text-[var(--color-muted)] mt-1 tabular-nums">
                    <BsCalendarEvent aria-hidden="true" />
                    {new Date(exam.startDate).toLocaleDateString()} – {new Date(exam.endDate).toLocaleDateString()}
                  </p>
                </div>

                {role === 'student' && (
                  exam.isReleased ? (
                    exam.blockedCandidates?.includes(user?.id) ? (
                      <div className="text-left md:text-right">
                        <span className="inline-block px-3 py-1.5 bg-[#FEF2F2] dark:bg-[#3A1E1E] border border-[#FECACA] dark:border-[#7F1D1D] text-[#A4432F] dark:text-[#FCA5A5] rounded-[6px] text-xs font-semibold">
                          Access Blocked
                        </span>
                        <p className="text-xs text-[var(--color-muted)] mt-1">Please contact the school office.</p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate(`/student/hallticket/${exam._id}`)}
                        className="inline-flex items-center gap-2 min-h-[42px] bg-[#1E3A5F] hover:bg-[#162C49] text-white px-4 rounded-[6px] font-semibold text-sm"
                      >
                        <BsPrinter aria-hidden="true" /> Hall Ticket
                      </button>
                    )
                  ) : (
                    <span className="text-xs font-medium text-[var(--color-muted)] px-3 py-1.5 rounded-[4px] bg-[var(--color-paper)] border border-[var(--color-border)]">
                      Hall ticket not yet released
                    </span>
                  )
                )}
              </div>

              {exam.description && (
                <div className="bg-[var(--color-paper)] p-4 rounded-[6px] border border-[var(--color-border)] text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)] mb-1">Instructions</p>
                  <p className="text-[var(--color-text)] whitespace-pre-line leading-relaxed">{exam.description}</p>
                </div>
              )}

              <div className="overflow-x-auto border border-[var(--color-border)] rounded-[6px]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] uppercase text-xs border-b border-[var(--color-border)]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">Subject</th>
                      <th className="px-4 py-3 font-semibold text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {exam.timetable.map((t, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-medium text-[#1E3A5F] dark:text-[#93C5FD] tabular-nums whitespace-nowrap">
                          {new Date(t.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[var(--color-text)]">{t.subject}</td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-muted)] tabular-nums whitespace-nowrap">
                            <BsClock size={12} aria-hidden="true" /> {t.time}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          {exams.length === 0 && (
            <div className="text-center py-16 bg-[var(--color-surface)] rounded-[8px] border border-[var(--color-border)]">
              <BsCalendarEvent size={36} className="mx-auto text-[var(--color-muted)] mb-3" aria-hidden="true" />
              <p className="text-base font-semibold text-[var(--color-text)]">No exams scheduled yet</p>
              <p className="text-sm text-[var(--color-muted)] mt-1">Check back later for updates.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewExams;
