import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { BsList } from 'react-icons/bs';
import Sidebar from './Sidebar';

const AdminDashboard = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-gray-900 text-gray-100">
            {/* Desktop & Mobile Drawer Sidebar */}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <div className="flex-1 flex flex-col min-w-0">
                {/* Mobile Header */}
                <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
                    <button
                        type="button"
                        aria-label="Open navigation menu"
                        onClick={() => setSidebarOpen(true)}
                        className="p-2 rounded-lg text-gray-200 hover:bg-slate-800"
                    >
                        <BsList size={24} />
                    </button>
                    <span className="font-bold text-white">Admin Panel</span>
                    <span className="w-8" />
                </header>

                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
