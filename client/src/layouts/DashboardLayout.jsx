import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NavItem = ({ to, icon, label, end = false }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      isActive
        ? 'flex items-center gap-3 px-3 py-2.5 rounded-xl text-indigo-400 bg-indigo-600/20 border border-indigo-500/20 text-sm font-medium transition-all duration-150 cursor-pointer'
        : 'flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-sm font-medium transition-all duration-150 cursor-pointer'
    }
  >
    <span className="text-base">{icon}</span>
    <span>{label}</span>
  </NavLink>
);

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const isAdmin = user?.role === 'superAdmin';
  const isClubAdmin = user?.role === 'clubAdmin' || isAdmin;

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-slate-900 border-r border-slate-800 w-64">
      {/* Logo */}
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold">C</span>
          </div>
          <div>
            <p className="text-white font-bold text-sm">CampusHub</p>
            <p className="text-slate-500 text-xs capitalize">{user?.role || 'student'}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider px-3 pt-2 pb-1">Main</p>
        <NavItem to="/dashboard" icon="⊞" label="Dashboard" end />
        <NavItem to="/clubs" icon="🏛" label="Clubs" />
        <NavItem to="/events" icon="🗓" label="Events" />
        <NavItem to="/profile" icon="👤" label="Profile" />

        {isClubAdmin && (
          <>
            <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider px-3 pt-4 pb-1">Manage</p>
            <NavItem to="/clubs/create" icon="+" label="Create Club" />
            <NavItem to="/events/create" icon="+" label="Create Event" />
          </>
        )}

        {isAdmin && (
          <>
            <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider px-3 pt-4 pb-1">Admin</p>
            <NavItem to="/admin" icon="📊" label="Admin Dashboard" end />
            <NavItem to="/admin/users" icon="👥" label="Users" />
            <NavItem to="/admin/clubs" icon="✅" label="Club Approvals" />
          </>
        )}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-slate-800">
        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 cursor-pointer transition-all"
          onClick={handleLogout}
        >
          <div className="w-7 h-7 rounded-full bg-indigo-600/30 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
            <span className="text-indigo-400 text-xs font-bold">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <span className="text-slate-500 text-sm">↩</span>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-950">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-slate-800 bg-slate-900">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-400 hover:text-white text-xl">☰</button>
          <span className="text-white font-bold">CampusHub</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}