import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const ROLES = ['All', 'student', 'clubAdmin', 'superAdmin'];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  useEffect(() => { fetchUsers(); }, [search, role, page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { search, role, page, limit: 20 } });
      setUsers(data.users);
      setPagination(data.pagination);
    } finally { setLoading(false); }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}`, { role: newRole });
      toast.success('Role updated');
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleToggleActive = async (userId, current) => {
    try {
      await api.put(`/admin/users/${userId}`, { isActive: !current });
      toast.success(`User ${current ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (userId, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">{pagination.total || 0} total users</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input className="input flex-1" placeholder="🔍  Search users..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select className="input sm:w-44" value={role} onChange={e => { setRole(e.target.value); setPage(1); }}>
          {ROLES.map(r => <option key={r} value={r}>{r === 'All' ? 'All Roles' : r}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-left">
                <th className="px-4 py-3 text-xs text-slate-500 font-semibold uppercase tracking-wider">User</th>
                <th className="px-4 py-3 text-xs text-slate-500 font-semibold uppercase tracking-wider">Role</th>
                <th className="px-4 py-3 text-xs text-slate-500 font-semibold uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-xs text-slate-500 font-semibold uppercase tracking-wider">Joined</th>
                <th className="px-4 py-3 text-xs text-slate-500 font-semibold uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-surface-800 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-slate-500">No users found</td></tr>
              ) : users.map(u => (
                <tr key={u._id} className="hover:bg-surface-800/50 transition-all">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-600/20 border border-primary-500/20 flex items-center justify-center text-xs font-bold text-primary-400 flex-shrink-0">
                        {u.name?.[0]}
                      </div>
                      <div>
                        <p className="text-slate-200 font-medium">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={e => handleRoleChange(u._id, e.target.value)}
                      className="bg-surface-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    >
                      <option value="student">student</option>
                      <option value="clubAdmin">clubAdmin</option>
                      <option value="superAdmin">superAdmin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={u.isActive ? 'badge-green' : 'badge-red'}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleActive(u._id, u.isActive)}
                        className="text-xs px-2 py-1 rounded-lg bg-surface-800 text-slate-400 hover:text-white border border-slate-700 transition-all"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      {u.role !== 'superAdmin' && (
                        <button
                          onClick={() => handleDelete(u._id, u.name)}
                          className="text-xs px-2 py-1 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {[...Array(pagination.pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === i + 1 ? 'bg-primary-600 text-white' : 'bg-surface-800 text-slate-400 hover:text-white border border-slate-700'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
