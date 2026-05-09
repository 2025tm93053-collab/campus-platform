import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ClubDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchClub();
    fetchClubEvents();
  }, [id]);

  const fetchClub = async () => {
    try {
      const { data } = await api.get(`/clubs/${id}`);
      setClub(data.club);
    } catch {
      toast.error('Club not found');
      navigate('/clubs');
    } finally {
      setLoading(false);
    }
  };

  const fetchClubEvents = async () => {
    try {
      const { data } = await api.get(`/events?club=${id}&limit=5`);
      setEvents(data.events || []);
    } catch {}
  };

  const isMember = club?.members?.some(m => (m._id || m) === user?._id);
  const isOwner = club?.createdBy?._id === user?._id;

  const handleJoin = async () => {
    setJoining(true);
    try {
      const { data } = await api.post(`/clubs/join/${id}`);
      toast.success(data.message);
      fetchClub();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setJoining(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this club? This cannot be undone.')) return;
    try {
      await api.delete(`/clubs/${id}`);
      toast.success('Club deleted');
      navigate('/clubs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-48 bg-surface-800 rounded-2xl" />
        <div className="h-8 bg-surface-800 rounded w-1/3" />
        <div className="h-20 bg-surface-800 rounded" />
      </div>
    );
  }

  if (!club) return null;

  const statusColor = { approved: 'badge-green', pending: 'badge-yellow', rejected: 'badge-red' }[club.approvalStatus];

  return (
    <div className="animate-fade-in max-w-4xl">
      {/* Back */}
      <Link to="/clubs" className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
        ← Back to Clubs
      </Link>

      {/* Header card */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center text-4xl flex-shrink-0">
            {club.logo || '🏛'}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">{club.clubName}</h1>
              <span className={statusColor}>{club.approvalStatus}</span>
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-slate-400 mb-4">
              <span className="badge-primary">{club.category}</span>
              <span>👥 {club.members?.length || 0} members</span>
              <span>Founded by {club.createdBy?.name}</span>
            </div>
            <p className="text-slate-300 leading-relaxed">{club.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-slate-800">
          {user && club.approvalStatus === 'approved' && (
            <button onClick={handleJoin} disabled={joining} className={isMember ? 'btn-secondary' : 'btn-primary'}>
              {joining ? '...' : isMember ? 'Leave Club' : 'Join Club'}
            </button>
          )}
          {(isOwner || user?.role === 'superAdmin') && (
            <>
              <Link to={`/clubs/${id}/edit`} className="btn-secondary">Edit Club</Link>
              <button onClick={handleDelete} className="btn-danger">Delete</button>
            </>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Members */}
        <div className="card p-5">
          <h3 className="font-semibold text-white mb-4">Members ({club.members?.length})</h3>
          <div className="space-y-3">
            {club.members?.slice(0, 8).map(member => (
              <div key={member._id} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-primary-600/20 border border-primary-500/20 flex items-center justify-center text-xs font-bold text-primary-400">
                  {member.name?.[0]}
                </div>
                <div>
                  <p className="text-sm text-slate-200">{member.name}</p>
                  <p className="text-xs text-slate-500">{member.email}</p>
                </div>
              </div>
            ))}
            {club.members?.length > 8 && (
              <p className="text-sm text-slate-500">+{club.members.length - 8} more</p>
            )}
          </div>
        </div>

        {/* Club events */}
        <div className="md:col-span-2 card p-5">
          <h3 className="font-semibold text-white mb-4">Club Events</h3>
          {events.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No events yet</p>
          ) : (
            <div className="space-y-3">
              {events.map(ev => (
                <Link key={ev._id} to={`/events/${ev._id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-800 transition-all">
                  <div className="text-center bg-primary-500/10 rounded-lg p-2 border border-primary-500/20 text-xs font-bold text-primary-400 w-12">
                    <div>{new Date(ev.date).toLocaleString('default', { month: 'short' })}</div>
                    <div className="text-lg text-white">{new Date(ev.date).getDate()}</div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{ev.title}</p>
                    <p className="text-xs text-slate-500">📍 {ev.venue}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
