import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Technology', 'Arts', 'Sports', 'Academic', 'Cultural', 'Social', 'Business', 'Science', 'Other'];

export default function CreateClubPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    clubName: '', description: '', category: 'Technology',
    logo: '', coverImage: '',
    socialLinks: { instagram: '', twitter: '', website: '' },
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditing) {
      api.get(`/clubs/${id}`).then(({ data }) => {
        const c = data.club;
        setForm({
          clubName: c.clubName, description: c.description,
          category: c.category, logo: c.logo || '',
          coverImage: c.coverImage || '',
          socialLinks: c.socialLinks || { instagram: '', twitter: '', website: '' },
        });
      });
    }
  }, [id]);

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));
  const setSocial = (field) => (e) => setForm(p => ({ ...p, socialLinks: { ...p.socialLinks, [field]: e.target.value } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditing) {
        await api.put(`/clubs/${id}`, form);
        toast.success('Club updated!');
        navigate(`/clubs/${id}`);
      } else {
        const { data } = await api.post('/clubs', form);
        toast.success('Club submitted for approval!');
        navigate(`/clubs/${data.club._id}`);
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
        <h1 className="page-title">{isEditing ? 'Edit Club' : 'Create New Club'}</h1>
        <p className="page-subtitle">{isEditing ? 'Update your club details' : 'Submit your club for admin approval'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-3">Basic Information</h3>
          
          <div>
            <label className="label">Club Name *</label>
            <input className="input" placeholder="e.g. AI & Robotics Club" value={form.clubName} onChange={set('clubName')} required />
          </div>

          <div>
            <label className="label">Category *</label>
            <select className="input" value={form.category} onChange={set('category')}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea
              className="input min-h-[120px] resize-none"
              placeholder="Describe your club's mission, activities, and goals..."
              value={form.description}
              onChange={set('description')}
              required
            />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-3">Media & Branding</h3>
          
          <div>
            <label className="label">Logo (emoji or URL)</label>
            <input className="input" placeholder="🤖 or https://..." value={form.logo} onChange={set('logo')} />
            <p className="text-xs text-slate-500 mt-1">Use an emoji or paste an image URL</p>
          </div>
          
          <div>
            <label className="label">Cover Image URL</label>
            <input className="input" placeholder="https://..." value={form.coverImage} onChange={set('coverImage')} />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-3">Social Links</h3>
          
          <div>
            <label className="label">Instagram</label>
            <input className="input" placeholder="@yourclub" value={form.socialLinks.instagram} onChange={setSocial('instagram')} />
          </div>
          <div>
            <label className="label">Twitter / X</label>
            <input className="input" placeholder="@yourclub" value={form.socialLinks.twitter} onChange={setSocial('twitter')} />
          </div>
          <div>
            <label className="label">Website</label>
            <input className="input" placeholder="https://yourclub.com" value={form.socialLinks.website} onChange={setSocial('website')} />
          </div>
        </div>

        {!isEditing && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm">
            ℹ️ Your club will be reviewed by an admin before it appears publicly. This usually takes 24–48 hours.
          </div>
        )}

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? '...' : isEditing ? 'Update Club' : 'Submit for Approval'}
          </button>
        </div>
      </form>
    </div>
  );
}
