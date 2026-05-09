import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Workshop', 'Seminar', 'Competition', 'Social', 'Cultural', 'Sports', 'Hackathon', 'Concert', 'Other'];
const STATUSES = ['All', 'upcoming', 'ongoing', 'completed', 'cancelled'];

const statusBadge = { upcoming: 'badge-green', ongoing: 'badge-primary', completed: 'badge-slate', cancelled: 'badge-red' };

const EventCard = ({ event, registeredIds, onRegister }) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const isReg = registeredIds.includes(event._id);
  const isFull = event.capacity > 0 && event.registrations?.length >= event.capacity;

  const handle = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to register');
    setLoading(true);
    try { await onRegister(event._id); }
    finally { setLoading(false); }
  };

  return (
    <div className="card-hover flex flex-col animate-slide-up">
      {/* Date banner */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-center bg-primary-500/10 rounded-xl p-2.5 border border-primary-500/20 min-w-[50px]">
            <div className="text-xs text-primary-400 font-medium">{new Date(event.date).toLocaleString('default', { month: 'short' })}</div>
            <div className="text-xl font-bold text-white">{new Date(event.date).getDate()}</div>
          </div>
          <div>
            <p className="text-xs text-slate-500">{new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            <p className="text-xs text-slate-600">📍 {event.venue}</p>
          </div>
        </div>
        <span className={statusBadge[event.status]}>{event.status}</span>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-3">
        <div>
          <h3 className="font-bold text-white mb-1 line-clamp-2">{event.title}</h3>
          <p className="text-slate-400 text-sm line-clamp-2">{event.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="tag">{event.category}</span>
          {event.registrationFee > 0 && <span className="tag">₹{event.registrationFee}</span>}
          {event.capacity > 0 && <span className={`tag ${isFull ? 'text-red-400' : ''}`}>{isFull ? 'Full' : `${event.registrations?.length || 0}/${event.capacity}`}</span>}
        </div>

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-800">
          <span className="text-xs text-slate-500">by {event.createdBy?.name}</span>
          <div className="flex gap-2">
            <Link to={`/events/${event._id}`} className="btn-ghost text-xs px-2 py-1.5">Details</Link>
            {event.status !== 'cancelled' && event.status !== 'completed' && (
              <button
                onClick={handle}
                disabled={loading || (!isReg && isFull)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-50
                  ${isReg ? 'bg-surface-800 text-slate-300 border border-slate-700 hover:bg-surface-700' : 
                    isFull ? 'bg-surface-800 text-slate-500 cursor-not-allowed border border-slate-700' :
                    'bg-primary-600 hover:bg-primary-500 text-white'}`}
              >
                {loading ? '...' : isReg ? 'Unregister' : isFull ? 'Full' : 'Register'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [registeredIds, setRegisteredIds] = useState(user?.registeredEvents?.map(e => e._id || e) || []);

  useEffect(() => { fetchEvents(); }, [search, category, status, page]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events', { params: { search, category, status, page, limit: 12 } });
      setEvents(data.events);
      setPagination(data.pagination);
    } finally { setLoading(false); }
  };

  const handleRegister = async (eventId) => {
    try {
      const { data } = await api.post(`/events/register/${eventId}`);
      toast.success(data.message);
      if (data.registered) setRegisteredIds(p => [...p, eventId]);
      else setRegisteredIds(p => p.filter(id => id !== eventId));
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Events</h1>
          <p className="page-subtitle">{pagination.total || 0} events available</p>
        </div>
        {(user?.role === 'clubAdmin' || user?.role === 'superAdmin') && (
          <Link to="/events/create" className="btn-primary">+ Create Event</Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input className="input flex-1" placeholder="🔍  Search events..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select className="input sm:w-44" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input sm:w-36" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          {STATUSES.map(s => <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-64 animate-pulse" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <p className="text-5xl mb-4">🗓</p>
          <p className="text-lg font-medium text-slate-400">No events found</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map(ev => (
            <EventCard key={ev._id} event={ev} registeredIds={registeredIds} onRegister={handleRegister} />
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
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
