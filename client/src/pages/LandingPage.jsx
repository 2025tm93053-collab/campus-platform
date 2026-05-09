import { Link } from 'react-router-dom';

const features = [
  { icon: '🏛', title: 'Discover Clubs', desc: 'Find and join clubs that match your interests across tech, arts, sports, and more.' },
  { icon: '🗓', title: 'Attend Events', desc: 'Stay updated on workshops, seminars, competitions, and social gatherings.' },
  { icon: '🤝', title: 'Build Community', desc: 'Connect with like-minded peers and create lasting relationships on campus.' },
  { icon: '🚀', title: 'Lead & Grow', desc: 'Create your own club, host events, and develop leadership skills.' },
];

const stats = [
  { value: '50+', label: 'Active Clubs' },
  { value: '200+', label: 'Events/Semester' },
  { value: '5K+', label: 'Students' },
  { value: '20+', label: 'Categories' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-950 text-slate-100 font-sans">
      {/* Nav */}
      <nav className="border-b border-slate-800/50 sticky top-0 z-50 backdrop-blur-md bg-surface-950/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">C</span>
            </div>
            <span className="font-bold text-white text-lg">CampusHub</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-28 pb-24 px-6">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-600/10 blur-[120px] rounded-full" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary-500/20 bg-primary-500/10 text-primary-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
            New semester, new opportunities
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
            Your Campus,<br />
            <span className="text-gradient">Reimagined.</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            The all-in-one platform to discover clubs, attend events, and build your university community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary px-8 py-3.5 text-base">
              Start Exploring →
            </Link>
            <Link to="/login" className="btn-secondary px-8 py-3.5 text-base">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-800/50 py-12">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-6">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <div className="text-4xl font-extrabold text-gradient">{s.value}</div>
              <div className="text-slate-400 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Everything you need, in one place.</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">CampusHub brings together the tools students and clubs need to thrive.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(f => (
              <div key={f.title} className="card p-6 hover:border-primary-500/30 hover:glow transition-all duration-300 group">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-white font-semibold mb-2 group-hover:text-primary-400 transition-colors">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-600/10 to-purple-600/5" />
            <div className="relative z-10">
              <h2 className="text-3xl font-bold text-white mb-4">Ready to get involved?</h2>
              <p className="text-slate-400 mb-8">Join thousands of students already building their campus journey.</p>
              <Link to="/register" className="btn-primary px-8 py-3.5 text-base">
                Create Your Account →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-600 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">C</span>
            </div>
            <span className="text-slate-400 text-sm">CampusHub © 2025</span>
          </div>
          <div className="flex gap-6 text-slate-500 text-sm">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
            <span className="hover:text-white cursor-pointer transition-colors">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
