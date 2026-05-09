import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../services/api';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PIE_COLORS = ['#6172f3','#10b981','#f59e0b','#ef4444','#a78bfa'];

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className={`stat-card border-l-4 ${color}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-3xl font-extrabold text-white mt-1">{value ?? '—'}</p>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
      </div>
      <span className="text-2xl">{icon}</span>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then(({ data }) => setAnalytics(data.analytics))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="card h-28" />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card h-72" />
          <div className="card h-72" />
        </div>
      </div>
    );
  }

  const { totals, users, clubs, events, recentUsers, recentClubs, monthlyUsers } = analytics || {};

  // Prepare monthly chart data
  const now = new Date();
  const barData = Array.from({ length: 6 }, (_, i) => {
    const monthIdx = ((now.getMonth() - 5 + i) + 12) % 12;
    const found = monthlyUsers?.find(m => m._id === monthIdx + 1);
    return { month: MONTH_NAMES[monthIdx], users: found?.count || 0 };
  });

  const pieData = [
    { name: 'Students', value: users?.studentCount || 0 },
    { name: 'Club Admins', value: users?.clubAdminCount || 0 },
  ];

  const clubPieData = [
    { name: 'Approved', value: clubs?.approvedClubs || 0 },
    { name: 'Pending', value: clubs?.pendingClubs || 0 },
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Platform-wide analytics and management</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/users" className="btn-secondary text-sm">Manage Users</Link>
          <Link to="/admin/clubs" className="btn-primary text-sm">Club Approvals</Link>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="👥" label="Total Users" value={totals?.totalUsers} sub={`${users?.studentCount} students`} color="border-primary-500" />
        <StatCard icon="🏛" label="Total Clubs" value={totals?.totalClubs} sub={`${clubs?.pendingClubs} pending`} color="border-emerald-500" />
        <StatCard icon="🗓" label="Total Events" value={totals?.totalEvents} sub={`${events?.upcomingEvents} upcoming`} color="border-amber-500" />
        <StatCard icon="✅" label="Active Clubs" value={clubs?.approvedClubs} sub={`${clubs?.pendingClubs} awaiting`} color="border-purple-500" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Bar chart */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-semibold text-white mb-6">New Registrations (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} barSize={32}>
              <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#f1f5f9' }}
                cursor={{ fill: 'rgba(97,114,243,0.05)' }}
              />
              <Bar dataKey="users" fill="#6172f3" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie charts */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold text-white mb-3 text-sm">Users by Role</h3>
            <ResponsiveContainer width="100%" height={120}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={52} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-white mb-3 text-sm">Clubs by Status</h3>
            <ResponsiveContainer width="100%" height={120}>
              <PieChart>
                <Pie data={clubPieData} cx="50%" cy="50%" innerRadius={35} outerRadius={52} paddingAngle={3} dataKey="value">
                  {clubPieData.map((_, i) => <Cell key={i} fill={[PIE_COLORS[1], PIE_COLORS[2]][i]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent data */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent users */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Recent Users</h3>
            <Link to="/admin/users" className="text-xs text-primary-400 hover:text-primary-300 transition-colors">View all →</Link>
          </div>
          <div className="space-y-3">
            {recentUsers?.map(u => (
              <div key={u._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-800 transition-all">
                <div className="w-8 h-8 rounded-full bg-primary-600/20 border border-primary-500/20 flex items-center justify-center text-sm font-bold text-primary-400 flex-shrink-0">
                  {u.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-200 truncate">{u.name}</p>
                  <p className="text-xs text-slate-500 truncate">{u.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                  ${u.role === 'superAdmin' ? 'bg-amber-500/15 text-amber-400' :
                    u.role === 'clubAdmin' ? 'bg-emerald-500/15 text-emerald-400' :
                    'bg-primary-500/15 text-primary-400'}`}>
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent clubs */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Recent Clubs</h3>
            <Link to="/admin/clubs" className="text-xs text-primary-400 hover:text-primary-300 transition-colors">Review →</Link>
          </div>
          <div className="space-y-3">
            {recentClubs?.map(club => (
              <div key={club._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-800 transition-all">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center text-base flex-shrink-0">
                  {club.logo || '🏛'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-200 truncate">{club.clubName}</p>
                  <p className="text-xs text-slate-500">by {club.createdBy?.name}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                  ${club.approvalStatus === 'approved' ? 'bg-emerald-500/15 text-emerald-400' :
                    club.approvalStatus === 'pending' ? 'bg-amber-500/15 text-amber-400' :
                    'bg-red-500/15 text-red-400'}`}>
                  {club.approvalStatus}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
