import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    BsGraphUp, BsPeople, BsPerson, BsCollection, BsCalendarEvent,
    BsCalendarRange, BsBook, BsPersonCheck, BsArrowUpRightCircle,
    BsCashStack, BsGear, BsBoxArrowRight, BsShieldLock, BsX
} from 'react-icons/bs';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
    { to: '/dashboard', label: 'Dashboard', icon: BsGraphUp },
    { to: '/dashboard/students', label: 'Students', icon: BsPeople },
    { to: '/dashboard/teachers', label: 'Teachers', icon: BsPerson },
    { to: '/dashboard/classes', label: 'Classes', icon: BsCollection },
    { to: '/dashboard/examination', label: 'Examination Cell', icon: BsCalendarEvent },
    { to: '/dashboard/academic-years', label: 'Academic Years', icon: BsCalendarRange },
    { to: '/dashboard/subjects', label: 'Subjects', icon: BsBook },
    { to: '/dashboard/assignments', label: 'Assignments', icon: BsPersonCheck },
    { to: '/dashboard/promote', label: 'Promote Students', icon: BsArrowUpRightCircle },
    { to: '/dashboard/fees', label: 'Fees & Receipts', icon: BsCashStack },
    { to: '/dashboard/settings', label: 'School Settings', icon: BsGear }
];

const Sidebar = ({ isOpen = false, onClose }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const content = (
        <div className="w-64 bg-slate-900 text-white h-full min-h-screen flex flex-col shadow-2xl border-r border-slate-800">
            <div className="p-5 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                    <BsShieldLock size={24} className="text-blue-500" />
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Admin Panel
                    </h1>
                </div>
                {onClose && (
                    <button
                        type="button"
                        aria-label="Close navigation menu"
                        onClick={onClose}
                        className="md:hidden p-1 text-gray-400 hover:text-white"
                    >
                        <BsX size={24} />
                    </button>
                )}
            </div>

            <nav className="flex-1 mt-4 px-3 overflow-y-auto" aria-label="Admin Navigation">
                <ul className="space-y-1.5">
                    {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                        const active = location.pathname === to;
                        return (
                            <li key={to}>
                                <Link
                                    to={to}
                                    onClick={() => onClose && onClose()}
                                    className={`flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                                        active
                                            ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                            : 'text-gray-300 hover:text-white hover:bg-slate-800'
                                    }`}
                                >
                                    <Icon className="mr-3 text-lg shrink-0" />
                                    <span>{label}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center w-full px-3.5 py-2.5 text-red-400 hover:text-white hover:bg-red-600/90 rounded-xl transition text-sm font-medium"
                >
                    <BsBoxArrowRight className="mr-3 text-lg" />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop fixed sidebar */}
            <aside className="hidden md:block shrink-0">{content}</aside>

            {/* Mobile drawer overlay */}
            {isOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <div className="fixed inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
                    <div className="relative z-10">{content}</div>
                </div>
            )}
        </>
    );
};

export default Sidebar;
