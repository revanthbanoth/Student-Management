import React, { useState, useEffect } from 'react';
import api from '../../api';
import { useNavigate, useParams } from 'react-router-dom';
import BackButton from '../BackButton';
import { useToast } from '../../context/ToastContext';

const AddTeacher = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [contact, setContact] = useState('');

  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      api.get(`/teacher/teacher/${id}`)
        .then((res) => {
          const teacher = res.data;
          setUsername(teacher.username);
          setEmail(teacher.email);
          setSubject(teacher.subject);
          setContact(teacher.contact);
        })
        .catch((err) => console.log(err));
    }
  }, [id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (id) {
      api.put(`/teacher/teacher/${id}`, { username, email, subject, contact })
        .then((res) => {
          if (res.data.updated) {
            toast.success('Teacher updated.');
            navigate('/dashboard/teachers');
          } else {
            toast.error('Update failed');
          }
        })
        .catch((err) => console.log(err));
    } else {
      api.post('/teacher/register', { username, password, email, subject, contact })
        .then((res) => {
          if (res.data.registered) {
            toast.success('Teacher registered.');
            navigate('/dashboard/teachers');
          } else {
            toast.error('Registration failed');
          }
        })
        .catch((err) => console.log(err));
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard/teachers" />
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">{id ? 'Edit Teacher' : 'Add Teacher'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 space-y-4">
        <div>
          <label htmlFor="t-username" className="block text-sm font-medium text-[var(--color-text)] mb-1">Username</label>
          <input id="t-username" type="text" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        {!id && (
          <div>
            <label htmlFor="t-password" className="block text-sm font-medium text-[var(--color-text)] mb-1">Password</label>
            <input id="t-password" type="password" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        )}
        <div>
          <label htmlFor="t-email" className="block text-sm font-medium text-[var(--color-text)] mb-1">Email</label>
          <input id="t-email" type="email" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="t-subject" className="block text-sm font-medium text-[var(--color-text)] mb-1">Subject</label>
          <input id="t-subject" type="text" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={subject} onChange={(e) => setSubject(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="t-contact" className="block text-sm font-medium text-[var(--color-text)] mb-1">Contact</label>
          <input id="t-contact" type="tel" className="w-full min-h-[44px] px-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-base text-[var(--color-text)] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={contact} onChange={(e) => setContact(e.target.value)} required />
        </div>
        <button type="submit" className="w-full min-h-[48px] bg-[#1E3A5F] hover:bg-[#162C49] text-white font-semibold rounded-[6px] transition-colors">
          {id ? 'Update Teacher' : 'Register Teacher'}
        </button>
      </form>
    </div>
  );
};

export default AddTeacher;
