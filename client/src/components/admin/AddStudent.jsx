import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BackButton from '../BackButton';
import api from '../../api';

const AddStudent = () => {
    const [form, setForm] = useState({
        username: '',
        roll: '',
        password: '',
        class_id: '',
        grade: '',
        section: '',
        gender: '',
        admissionNumber: '',
        dateOfBirth: '',
        email: '',
        contact: '',
        address: '',
        guardianName: '',
        guardianPhone: '',
        guardianRelation: '',
        status: 'Active'
    });
    const [classes, setClasses] = useState([]);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        api.get('/class/classes')
            .then((res) => setClasses(Array.isArray(res.data) ? res.data : []))
            .catch((err) => console.error(err));
    }, []);

    useEffect(() => {
        if (id) {
            api.get(`/student/student/${id}`)
                .then((res) => {
                    const s = res.data;
                    setForm({
                        username: s.username || '',
                        roll: s.roll || '',
                        password: '',
                        class_id: s.class_id?._id || s.class_id || '',
                        grade: s.grade || '',
                        section: s.section || '',
                        gender: s.gender || '',
                        admissionNumber: s.admissionNumber || '',
                        dateOfBirth: s.dateOfBirth ? new Date(s.dateOfBirth).toISOString().slice(0, 10) : '',
                        email: s.email || '',
                        contact: s.contact || '',
                        address: s.address || '',
                        guardianName: s.guardian?.name || '',
                        guardianPhone: s.guardian?.phone || '',
                        guardianRelation: s.guardian?.relation || '',
                        status: s.status || 'Active'
                    });
                })
                .catch((err) => console.error(err));
        }
    }, [id]);

    const handleClassSelect = (classId) => {
        const matched = classes.find((c) => c._id === classId);
        if (matched) {
            setForm((prev) => ({ ...prev, class_id: matched._id, grade: matched.name, section: matched.section }));
        } else {
            setForm((prev) => ({ ...prev, class_id: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const payload = {
            username: form.username,
            roll: form.roll,
            grade: form.grade,
            section: form.section,
            gender: form.gender,
            class_id: form.class_id || null,
            admissionNumber: form.admissionNumber || undefined,
            dateOfBirth: form.dateOfBirth || null,
            email: form.email,
            contact: form.contact,
            address: form.address,
            status: form.status,
            guardian: {
                name: form.guardianName,
                phone: form.guardianPhone,
                relation: form.guardianRelation
            }
        };

        try {
            if (id) {
                const res = await api.put(`/student/student/${id}`, payload);
                if (res.data.updated) navigate('/dashboard/students');
            } else {
                const res = await api.post('/student/register', { ...payload, password: form.password });
                if (res.data.registered) navigate('/dashboard/students');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save student.');
        }
    };

    const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

    return (
        <div className="max-w-3xl mx-auto pt-4">
            <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl border-t-4 border-blue-500 border border-gray-700">
                <div className="mb-4"><BackButton to="/dashboard/students" /></div>
                <h2 className="text-2xl font-bold text-white mb-6 text-center">{id ? 'Edit Student Profile' : 'Register New Student'}</h2>

                {error && <div className="mb-4 p-3 rounded-lg bg-red-900/40 border border-red-500/40 text-red-200 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Username *</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.username} onChange={setField('username')} required />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Roll No *</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.roll} onChange={setField('roll')} required />
                    </div>
                    {!id && (
                        <div>
                            <label className="block text-gray-300 text-xs font-bold mb-1">Password *</label>
                            <input type="password" minLength={6} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.password} onChange={setField('password')} required />
                        </div>
                    )}
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Assign Existing Class</label>
                        <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.class_id} onChange={(e) => handleClassSelect(e.target.value)}>
                            <option value="">-- Optional Class Link --</option>
                            {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Grade *</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.grade} onChange={setField('grade')} required />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Section *</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.section} onChange={setField('section')} required />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Gender *</label>
                        <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.gender} onChange={setField('gender')} required>
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Status</label>
                        <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.status} onChange={setField('status')}>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                            <option value="Graduated">Graduated</option>
                            <option value="Transferred">Transferred</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Admission No</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.admissionNumber} onChange={setField('admissionNumber')} />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Date of Birth</label>
                        <input type="date" className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.dateOfBirth} onChange={setField('dateOfBirth')} />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Email</label>
                        <input type="email" className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.email} onChange={setField('email')} />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Contact Phone</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.contact} onChange={setField('contact')} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-gray-300 text-xs font-bold mb-1">Address</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.address} onChange={setField('address')} />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Guardian Name</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.guardianName} onChange={setField('guardianName')} />
                    </div>
                    <div>
                        <label className="block text-gray-300 text-xs font-bold mb-1">Guardian Phone</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" value={form.guardianPhone} onChange={setField('guardianPhone')} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-gray-300 text-xs font-bold mb-1">Guardian Relation</label>
                        <input className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg" placeholder="Father / Mother / Guardian" value={form.guardianRelation} onChange={setField('guardianRelation')} />
                    </div>

                    <button type="submit" className="md:col-span-2 mt-2 bg-blue-600 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-blue-500 transition">
                        {id ? 'Update Student' : 'Register Student'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddStudent;
