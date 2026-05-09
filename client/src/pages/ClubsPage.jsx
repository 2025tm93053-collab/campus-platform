import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Technology', 'Arts', 'Sports', 'Academic', 'Cultural', 'Social', 'Business', 'Science', 'Other'];

const ClubCard = ({ club, onJoin, joinedIds }) => {
  const [joining, setJoining] = useState(false);
  const { user } = useAuth();
  const isMember = joinedIds.includes(club._id);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to join clubs');
    setJoining(true);
    try {
      await onJoin(club._id);
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="card-hover p-5 flex flex-col gap-4 animate-slide-up">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center text-2xl flex-shrink-0">
          {club.logo || '🏛'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white truncate">{club.clubName}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="badge-primary">{club.category}</span>
          </div>
        </div>
      </div>
      <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">{club.description}</p>
      <div className="flex items-center justify-between pt-2 border-t border-slate-800">
        <span className="text-slate-500 text-xs">👥 {club.members?.length || 0} members</span>
        <div className="flex gap-2">
          <Link to={`/clubs/${club._id}`} className="btn-ghost text-xs px-3 py-1.5">View</Link>
          <button
            onClick={handleJoin}
            disabled={joining}
            className={isMember ? 'btn-secondary text-xs px-3 py-1.5' : 'btn-primary text-xs px-3 py-1.5'}
          >
            {joining ? '...' : isMember ? 'Leave' : 'Join'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function ClubsPage() {
  const { user, updateUser } = useAuth();
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [joinedIds, setJoinedIds] = useState(user?.joinedClubs?.map(c => c._id || c) || []);

  useEffect(() => {
    fetchClubs();
  }, [search, category, page]);

  const fetchClubs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/clubs', { params: { search, category, page, limit: 12 } });
      setClubs(data.clubs);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (clubId) => {
    try {
      const { data } = await api.post(`/clubs/join/${clubId}`);
      toast.success(data.message);
      if (data.joined) {
        setJoinedIds(p => [...p, clubId]);
      } else {
        setJoinedIds(p => p.filter(id => id !== clubId));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Explore Clubs</h1>
          <p className="page-subtitle">Find your community • {pagination.total || 0} clubs available</p>
        </div>
        {(user?.role === 'clubAdmin' || user?.role === 'superAdmin') && (
          <Link to="/clubs/create" className="btn-primary">+ Create Club</Link>
        )}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          className="input flex-1"
          placeholder="🔍  Search clubs..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <select className="input sm:w-48" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => { setCategory(c); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              category === c ? 'bg-primary-600 text-white' : 'bg-surface-800 text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse space-y-3">
              <div className="flex gap-4">
                <div className="w-14 h-14 bg-surface-800 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-surface-800 rounded w-3/4" />
                  <div className="h-3 bg-surface-800 rounded w-1/2" />
                </div>
              </div>
              <div className="h-10 bg-surface-800 rounded" />
            </div>
          ))}
        </div>
      ) : clubs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <p className="text-5xl mb-4">🏛</p>
          <p className="text-lg font-medium text-slate-400">No clubs found</p>
          <p className="text-sm">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clubs.map(club => (
            <ClubCard key={club._id} club={club} onJoin={handleJoin} joinedIds={joinedIds} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {[...Array(pagination.pages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                page === i + 1 ? 'bg-primary-600 text-white' : 'bg-surface-800 text-slate-400 hover:text-white border border-slate-700'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
