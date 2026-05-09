import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const StatCard = ({ icon, label, value, color = 'primary', to }) => (
  <Link to={to || '#'} className="stat-card hover:border-slate-700 transition-all group">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl
      ${color === 'primary' ? 'bg-primary-500/15' : color === 'green' ? 'bg-emerald-500/15' : 
        color === 'amber' ? 'bg-amber-500/15' : 'bg-purple-500/15'}`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-slate-400 text-sm">{label}</p>
    </div>
  </Link>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [evRes, clubRes] = await Promise.all([
          api.get('/events?limit=5&status=upcoming'),
          api.get('/clubs?limit=6'),
        ]);
        setEvents(evRes.data.events);
        setClubs(clubRes.data.clubs);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const joinedCount = user?.joinedClubs?.length || 0;
  const registeredCount = user?.registeredEvents?.length || 0;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="page-subtitle">Here's what's happening on campus.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/events" className="btn-secondary text-sm">Browse Events</Link>
          <Link to="/clubs" className="btn-primary text-sm">Explore Clubs</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="🏛" label="Joined Clubs" value={joinedCount} color="primary" to="/clubs" />
        <StatCard icon="🗓" label="My Events" value={registeredCount} color="green" to="/events" />
        <StatCard icon="🎯" label="Upcoming" value={events.length} color="amber" to="/events" />
        <StatCard icon="🌐" label="Active Clubs" value={clubs.length} color="purple" to="/clubs" />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Upcoming events */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Upcoming Events</h2>
            <Link to="/events" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">View all →</Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="card p-4 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-surface-800 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-surface-800 rounded w-3/4" />
                      <div className="h-3 bg-surface-800 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))
            ) : events.length === 0 ? (
              <div className="card p-8 text-center text-slate-500">
                <p className="text-3xl mb-2">🗓</p>
                <p>No upcoming events</p>
              </div>
            ) : events.map(ev => (
              <Link key={ev._id} to={`/events/${ev._id}`} className="card-hover p-4 flex items-start gap-4 group">
                <div className="flex-shrink-0 text-center bg-primary-500/10 rounded-xl p-3 border border-primary-500/20">
                  <div className="text-xs text-primary-400 font-medium">
                    {new Date(ev.date).toLocaleString('default', { month: 'short' })}
                  </div>
                  <div className="text-xl font-bold text-white">
                    {new Date(ev.date).getDate()}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white group-hover:text-primary-400 transition-colors truncate">{ev.title}</h3>
                  <p className="text-slate-500 text-sm mt-0.5">📍 {ev.venue}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="tag">{ev.category}</span>
                    <span className="text-slate-600 text-xs">{ev.registrations?.length || 0} registered</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Featured clubs */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Featured Clubs</h2>
            <Link to="/clubs" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">View all →</Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="card p-3 animate-pulse flex gap-3">
                  <div className="w-10 h-10 bg-surface-800 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-surface-800 rounded w-3/4" />
                    <div className="h-3 bg-surface-800 rounded w-1/2" />
                  </div>
                </div>
              ))
            ) : clubs.map(club => (
              <Link key={club._id} to={`/clubs/${club._id}`} className="card-hover p-3 flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center text-lg flex-shrink-0">
                  {club.logo || '🏛'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm group-hover:text-primary-400 transition-colors truncate">{club.clubName}</p>
                  <p className="text-slate-500 text-xs">{club.members?.length || 0} members • {club.category}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
