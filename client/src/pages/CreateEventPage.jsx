import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Workshop', 'Seminar', 'Competition', 'Social', 'Cultural', 'Sports', 'Hackathon', 'Concert', 'Other'];
const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

export default function CreateEventPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: '', description: '', date: '', endDate: '', venue: '',
    category: 'Workshop', capacity: 0, registrationFee: 0,
    status: 'upcoming', banner: '', tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [clubs, setClubs] = useState([]);

  useEffect(() => {
    api.get('/clubs/my-clubs').then(({ data }) => setClubs(data.clubs)).catch(() => {});
    if (isEditing) {
      api.get(`/events/${id}`).then(({ data }) => {
        const ev = data.event;
        setForm({
          title: ev.title, description: ev.description,
          date: ev.date ? new Date(ev.date).toISOString().slice(0, 16) : '',
          endDate: ev.endDate ? new Date(ev.endDate).toISOString().slice(0, 16) : '',
          venue: ev.venue, category: ev.category,
          capacity: ev.capacity || 0, registrationFee: ev.registrationFee || 0,
          status: ev.status, banner: ev.banner || '',
          tags: ev.tags?.join(', ') || '',
        });
      });
    }
  }, [id]);

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };
    try {
      if (isEditing) {
        await api.put(`/events/${id}`, payload);
        toast.success('Event updated!');
        navigate(`/events/${id}`);
      } else {
        const { data } = await api.post('/events', payload);
        toast.success('Event created!');
        navigate(`/events/${data.event._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="page-header">
        <h1 className="page-title">{isEditing ? 'Edit Event' : 'Create New Event'}</h1>
        <p className="page-subtitle">{isEditing ? 'Update event details' : 'Add a new event for your club'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-3">Event Details</h3>
          
          <div>
            <label className="label">Event Title *</label>
            <input className="input" placeholder="e.g. Annual Hackathon 2025" value={form.title} onChange={set('title')} required />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Category *</label>
              <select className="input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={set('status')}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea
              className="input min-h-[120px] resize-none"
              placeholder="Describe the event, agenda, what to bring..."
              value={form.description}
              onChange={set('description')}
              required
            />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-3">Schedule & Venue</h3>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date & Time *</label>
              <input type="datetime-local" className="input" value={form.date} onChange={set('date')} required />
            </div>
            <div>
              <label className="label">End Date & Time</label>
              <input type="datetime-local" className="input" value={form.endDate} onChange={set('endDate')} />
            </div>
          </div>

          <div>
            <label className="label">Venue *</label>
            <input className="input" placeholder="e.g. Main Auditorium, Block A" value={form.venue} onChange={set('venue')} required />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-3">Registration</h3>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Capacity <span className="text-slate-500">(0 = unlimited)</span></label>
              <input type="number" className="input" min="0" value={form.capacity} onChange={set('capacity')} />
            </div>
            <div>
              <label className="label">Registration Fee (₹)</label>
              <input type="number" className="input" min="0" value={form.registrationFee} onChange={set('registrationFee')} />
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-3">Media & Extras</h3>
          
          <div>
            <label className="label">Banner Image URL</label>
            <input className="input" placeholder="https://..." value={form.banner} onChange={set('banner')} />
          </div>
          <div>
            <label className="label">Tags <span className="text-slate-500">(comma-separated)</span></label>
            <input className="input" placeholder="coding, AI, beginner-friendly" value={form.tags} onChange={set('tags')} />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? '...' : isEditing ? 'Update Event' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
}
