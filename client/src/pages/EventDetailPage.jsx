import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(({ data }) => setEvent(data.event))
      .catch(() => { toast.error('Event not found'); navigate('/events'); })
      .finally(() => setLoading(false));
  }, [id]);

  const isRegistered = event?.registrations?.some(r => (r.user?._id || r.user) === user?._id);
  const isOwner = event?.createdBy?._id === user?._id;
  const isFull = event?.capacity > 0 && event?.registrations?.length >= event?.capacity;

  const handleRegister = async () => {
    setActing(true);
    try {
      const { data } = await api.post(`/events/register/${id}`);
      toast.success(data.message);
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.event);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setActing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this event?')) return;
    try {
      await api.delete(`/events/${id}`);
      toast.success('Event deleted');
      navigate('/events');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse max-w-4xl">
      <div className="h-6 bg-surface-800 rounded w-24" />
      <div className="h-12 bg-surface-800 rounded w-2/3" />
      <div className="h-32 bg-surface-800 rounded" />
    </div>
  );

  if (!event) return null;

  const statusColors = { upcoming: 'badge-green', ongoing: 'badge-primary', completed: 'badge-slate', cancelled: 'badge-red' };

  return (
    <div className="animate-fade-in max-w-4xl">
      <Link to="/events" className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
        ← Back to Events
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className={statusColors[event.status]}>{event.status}</span>
              <span className="tag">{event.category}</span>
              {event.registrationFee > 0 && <span className="tag">₹{event.registrationFee}</span>}
            </div>
            <h1 className="text-3xl font-extrabold text-white mb-4">{event.title}</h1>
            <p className="text-slate-300 leading-relaxed">{event.description}</p>

            <div className="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800">
              <div className="flex items-start gap-3">
                <span className="text-2xl">📅</span>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Date & Time</p>
                  <p className="text-white font-medium">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="text-slate-400 text-sm">{new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">📍</span>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Venue</p>
                  <p className="text-white font-medium">{event.venue}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">👥</span>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Registrations</p>
                  <p className="text-white font-medium">
                    {event.registrations?.length || 0}{event.capacity > 0 ? ` / ${event.capacity}` : ''} registered
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🎫</span>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Fee</p>
                  <p className="text-white font-medium">{event.registrationFee > 0 ? `₹${event.registrationFee}` : 'Free'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Registrants */}
          {isOwner && event.registrations?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-white mb-4">Registered Attendees ({event.registrations.length})</h3>
              <div className="space-y-2">
                {event.registrations.map(reg => (
                  <div key={reg._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-800 transition-all">
                    <div className="w-7 h-7 rounded-full bg-primary-600/20 border border-primary-500/20 flex items-center justify-center text-xs font-bold text-primary-400">
                      {reg.user?.name?.[0]}
                    </div>
                    <div>
                      <p className="text-sm text-slate-200">{reg.user?.name}</p>
                      <p className="text-xs text-slate-500">Registered {new Date(reg.registeredAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-4">Organized by</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-600/20 border border-primary-500/20 flex items-center justify-center font-bold text-primary-400">
                {event.createdBy?.name?.[0]}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{event.createdBy?.name}</p>
                <p className="text-xs text-slate-500">{event.club?.clubName || 'Independent'}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          {user && event.status !== 'cancelled' && event.status !== 'completed' && (
            <div className="card p-5 space-y-3">
              <button
                onClick={handleRegister}
                disabled={acting || (!isRegistered && isFull)}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 ${
                  isRegistered ? 'bg-surface-800 text-slate-300 border border-slate-700 hover:bg-surface-700' :
                  isFull ? 'bg-surface-800 text-slate-500 cursor-not-allowed border border-slate-700' :
                  'bg-primary-600 hover:bg-primary-500 text-white'
                }`}
              >
                {acting ? 'Processing...' : isRegistered ? '✓ Unregister' : isFull ? 'Event Full' : 'Register for Event'}
              </button>
              {isRegistered && <p className="text-xs text-emerald-400 text-center">✓ You're registered!</p>}
            </div>
          )}

          {(isOwner || user?.role === 'superAdmin') && (
            <div className="card p-4 space-y-2">
              <p className="text-xs text-slate-500 font-medium mb-2">Manage</p>
              <Link to={`/events/${id}/edit`} className="btn-secondary w-full text-sm justify-center">Edit Event</Link>
              <button onClick={handleDelete} className="btn-danger w-full text-sm justify-center">Delete Event</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
