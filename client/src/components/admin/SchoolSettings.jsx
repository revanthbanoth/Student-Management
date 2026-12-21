import React, { useEffect, useState } from 'react';
import api from '../../api';
import BackButton from '../BackButton';
import { useToast } from '../../context/ToastContext';

const SchoolSettings = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({
    schoolName: '',
    subtitle: '',
    address: '',
    logoUrl: '',
    examCentre: ''
  });

  useEffect(() => {
    api.get('/settings')
      .then((res) => setForm({
        schoolName: res.data.schoolName || '',
        subtitle: res.data.subtitle || '',
        address: res.data.address || '',
        logoUrl: res.data.logoUrl || '',
        examCentre: res.data.examCentre || ''
      }))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put('/settings', form);
      toast.success('School settings saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings.');
    }
  };

  const setField = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--color-border)]">
        <BackButton to="/dashboard" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text)]">School Settings</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] p-6 space-y-4">
        <div>
          <label htmlFor="set-name" className="block text-sm font-medium text-[var(--color-text)] mb-1">School Name *</label>
          <input id="set-name" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={form.schoolName} onChange={setField('schoolName')} required />
        </div>
        <div>
          <label htmlFor="set-sub" className="block text-sm font-medium text-[var(--color-text)] mb-1">Subtitle / Tagline</label>
          <input id="set-sub" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={form.subtitle} onChange={setField('subtitle')} />
        </div>
        <div>
          <label htmlFor="set-addr" className="block text-sm font-medium text-[var(--color-text)] mb-1">Address</label>
          <input id="set-addr" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={form.address} onChange={setField('address')} />
        </div>
        <div>
          <label htmlFor="set-centre" className="block text-sm font-medium text-[var(--color-text)] mb-1">Exam Centre (printed on Hall Tickets)</label>
          <input id="set-centre" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" value={form.examCentre} onChange={setField('examCentre')} />
        </div>
        <div>
          <label htmlFor="set-logo" className="block text-sm font-medium text-[var(--color-text)] mb-1">Logo URL (optional)</label>
          <input id="set-logo" className="w-full min-h-[44px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[6px] px-3 text-base text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" placeholder="https://..." value={form.logoUrl} onChange={setField('logoUrl')} />
        </div>
        <button type="submit" className="min-h-[44px] bg-[#1E3A5F] hover:bg-[#162C49] px-6 rounded-[6px] font-semibold text-white text-sm transition-colors">
          Save Settings
        </button>
      </form>
    </div>
  );
};

export default SchoolSettings;
