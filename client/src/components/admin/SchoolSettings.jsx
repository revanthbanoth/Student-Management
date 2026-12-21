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
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <BackButton to="/dashboard" />
                <h1 className="text-3xl font-bold text-white">School Settings</h1>
            </div>
            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-4">
                <div>
                    <label className="block text-xs text-gray-400 mb-1">School Name *</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.schoolName} onChange={setField('schoolName')} required />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Subtitle / Tagline</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.subtitle} onChange={setField('subtitle')} />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Address</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.address} onChange={setField('address')} />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Exam Centre (printed on Hall Tickets)</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" value={form.examCentre} onChange={setField('examCentre')} />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Logo URL (optional)</label>
                    <input className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="https://..." value={form.logoUrl} onChange={setField('logoUrl')} />
                </div>
                <button type="submit" className="bg-blue-600 hover:bg-blue-500 px-6 py-2.5 rounded-lg font-bold text-white text-sm">
                    Save Settings
                </button>
            </form>
        </div>
    );
};

export default SchoolSettings;
