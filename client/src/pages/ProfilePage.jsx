import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser, fetchProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    department: user?.department || '',
    year: user?.year || '',
    avatar: user?.avatar || '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));
  const setPw = (f) => (e) => setPwForm(p => ({ ...p, [f]: e.target.value }));

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.user);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) return toast.error('Passwords do not match');
    if (pwForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setPwLoading(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setPwLoading(false);
    }
  };

  const roleBadge = { student: 'badge-primary', clubAdmin: 'badge-green', superAdmin: 'badge-yellow' }[user?.role] || 'badge-slate';

  return (
    <div className="animate-fade-in max-w-3xl">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left column — avatar + stats */}
        <div className="space-y-4">
          <div className="card p-6 flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500/30 to-purple-500/30 border-2 border-primary-500/30 flex items-center justify-center text-3xl font-extrabold text-primary-400">
              {user?.avatar || user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-white font-bold text-lg">{user?.name}</h2>
              <p className="text-slate-400 text-sm">{user?.email}</p>
              <div className="flex justify-center mt-2 gap-2">
                <span className={roleBadge}>{user?.role}</span>
                {user?.year && <span className="badge-slate">{user?.year} Year</span>}
              </div>
            </div>
            {user?.bio && <p className="text-slate-400 text-sm leading-relaxed">{user.bio}</p>}
            {user?.department && <p className="text-slate-500 text-xs">🎓 {user.department}</p>}
          </div>

          <div className="card p-4">
            <h3 className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Activity</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Joined Clubs</span>
                <span className="text-white font-bold">{user?.joinedClubs?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Registered Events</span>
                <span className="text-white font-bold">{user?.registeredEvents?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Member Since</span>
                <span className="text-white text-sm">{new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          {user?.joinedClubs?.length > 0 && (
            <div className="card p-4">
              <h3 className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">My Clubs</h3>
              <div className="space-y-2">
                {user.joinedClubs.slice(0, 4).map(club => (
                  <Link key={club._id || club} to={`/clubs/${club._id || club}`} className="flex items-center gap-2 text-sm text-slate-300 hover:text-primary-400 transition-colors">
                    <span className="text-base">{club.logo || '🏛'}</span>
                    <span className="truncate">{club.clubName || 'Club'}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column — edit form */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile edit */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-800">
              <h3 className="font-semibold text-white">Profile Information</h3>
              {!editing && (
                <button onClick={() => setEditing(true)} className="btn-secondary text-xs px-3 py-1.5">Edit</button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input className="input" value={form.name} onChange={set('name')} required />
                </div>
                <div>
                  <label className="label">Bio</label>
                  <textarea className="input resize-none min-h-[80px]" placeholder="Tell others about yourself..." value={form.bio} onChange={set('bio')} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Department</label>
                    <input className="input" placeholder="e.g. Computer Science" value={form.department} onChange={set('department')} />
                  </div>
                  <div>
                    <label className="label">Year</label>
                    <select className="input" value={form.year} onChange={set('year')}>
                      <option value="">Select year</option>
                      {['1st', '2nd', '3rd', '4th', 'Graduate'].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Avatar (emoji or URL)</label>
                  <input className="input" placeholder="🧑‍💻 or https://..." value={form.avatar} onChange={set('avatar')} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={loading} className="btn-primary flex-1">
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 text-sm">
                <InfoRow label="Name" value={user?.name} />
                <InfoRow label="Email" value={user?.email} />
                <InfoRow label="Department" value={user?.department || '—'} />
                <InfoRow label="Year" value={user?.year || '—'} />
                <InfoRow label="Bio" value={user?.bio || '—'} />
              </div>
            )}
          </div>

          {/* Password change */}
          <div className="card p-6">
            <h3 className="font-semibold text-white mb-5 pb-3 border-b border-slate-800">Change Password</h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="label">Current Password</label>
                <input type="password" className="input" value={pwForm.currentPassword} onChange={setPw('currentPassword')} required />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" className="input" placeholder="Min 6 characters" value={pwForm.newPassword} onChange={setPw('newPassword')} required />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input type="password" className="input" value={pwForm.confirm} onChange={setPw('confirm')} required />
              </div>
              <button type="submit" disabled={pwLoading} className="btn-primary">
                {pwLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex gap-4">
      <span className="text-slate-500 w-28 flex-shrink-0">{label}</span>
      <span className="text-slate-200">{value}</span>
    </div>
  );
}
