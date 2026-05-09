import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const STATUSES = ['All', 'pending', 'approved', 'rejected'];

export default function AdminClubsPage() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('pending');
  const [rejectionModal, setRejectionModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => { fetchClubs(); }, [status]);

  const fetchClubs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/clubs', { params: { status } });
      setClubs(data.clubs);
    } finally { setLoading(false); }
  };

  const handleApprove = async (clubId) => {
    try {
      await api.put(`/admin/clubs/${clubId}/approval`, { status: 'approved' });
      toast.success('Club approved!');
      fetchClubs();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) return toast.error('Please provide a rejection reason');
    try {
      await api.put(`/admin/clubs/${rejectionModal}/approval`, { status: 'rejected', rejectionReason });
      toast.success('Club rejected');
      setRejectionModal(null);
      setRejectionReason('');
      fetchClubs();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (clubId, name) => {
    if (!confirm(`Permanently delete "${name}"?`)) return;
    try {
      await api.delete(`/admin/clubs/${clubId}`);
      toast.success('Club deleted');
      fetchClubs();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const statusBadge = { approved: 'badge-green', pending: 'badge-yellow', rejected: 'badge-red' };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Club Approvals</h1>
        <p className="page-subtitle">Review and manage club submissions</p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 mb-6">
        {STATUSES.map(s => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              status === s
                ? 'bg-primary-600 text-white'
                : 'bg-surface-800 text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            {s === 'All' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse flex gap-4">
              <div className="w-14 h-14 bg-surface-800 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-surface-800 rounded w-1/3" />
                <div className="h-4 bg-surface-800 rounded w-2/3" />
                <div className="h-3 bg-surface-800 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : clubs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <p className="text-5xl mb-4">✅</p>
          <p className="text-lg font-medium text-slate-400">
            {status === 'pending' ? 'No pending clubs — all caught up!' : 'No clubs found'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {clubs.map(club => (
            <div key={club._id} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Logo */}
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center text-2xl flex-shrink-0">
                  {club.logo || '🏛'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-bold text-white text-lg">{club.clubName}</h3>
                    <span className={statusBadge[club.approvalStatus]}>{club.approvalStatus}</span>
                    <span className="badge-slate">{club.category}</span>
                  </div>
                  <p className="text-slate-400 text-sm line-clamp-2 mb-2">{club.description}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                    <span>👤 Submitted by <span className="text-slate-300">{club.createdBy?.name}</span></span>
                    <span>📧 {club.createdBy?.email}</span>
                    <span>📅 {new Date(club.createdAt).toLocaleDateString()}</span>
                    <span>👥 {club.members?.length || 0} members</span>
                  </div>
                  {club.approvalStatus === 'rejected' && club.rejectionReason && (
                    <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                      <p className="text-xs text-red-400 font-medium">Rejection reason:</p>
                      <p className="text-xs text-red-300 mt-0.5">{club.rejectionReason}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-row sm:flex-col gap-2 flex-shrink-0">
                  {club.approvalStatus === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(club._id)}
                        className="px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 text-sm font-semibold transition-all"
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => setRejectionModal(club._id)}
                        className="px-4 py-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/25 text-sm font-semibold transition-all"
                      >
                        ✕ Reject
                      </button>
                    </>
                  )}
                  {club.approvalStatus === 'rejected' && (
                    <button
                      onClick={() => handleApprove(club._id)}
                      className="px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 text-sm font-semibold transition-all"
                    >
                      Re-approve
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(club._id, club.clubName)}
                    className="px-4 py-2 rounded-xl bg-surface-800 text-slate-400 border border-slate-700 hover:text-red-400 hover:border-red-500/30 text-sm font-medium transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rejection modal */}
      {rejectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setRejectionModal(null)} />
          <div className="relative z-10 card p-6 w-full max-w-md animate-slide-up">
            <h3 className="font-bold text-white text-lg mb-2">Reject Club</h3>
            <p className="text-slate-400 text-sm mb-4">Provide a reason so the submitter can improve their application.</p>
            <textarea
              className="input resize-none min-h-[100px] mb-4"
              placeholder="e.g. Incomplete description, duplicate club exists..."
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              autoFocus
            />
            <div className="flex gap-3">
              <button onClick={() => setRejectionModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleReject} className="btn-danger flex-1">Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
