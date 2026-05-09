import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthLayout() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-gradient-to-br from-primary-900/30 to-surface-900 p-12 border-r border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-20 right-10 w-56 h-56 bg-purple-500 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="text-white font-bold text-xl">CampusHub</span>
          </div>
        </div>
        <div className="relative z-10 space-y-6">
          <blockquote className="text-2xl font-semibold text-white leading-relaxed">
            "Where every student finds their community."
          </blockquote>
          <div className="flex flex-col gap-3">
            {[
              { icon: '🎓', text: '50+ Active Clubs' },
              { icon: '🗓️', text: '200+ Events per Semester' },
              { icon: '👥', text: '5,000+ Students Connected' },
            ].map(item => (
              <div key={item.text} className="flex items-center gap-3 text-slate-300">
                <span className="text-lg">{item.icon}</span>
                <span className="text-sm font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-slate-500 text-xs">
          © 2025 CampusHub. All rights reserved.
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-surface-950">
        <div className="w-full max-w-md animate-slide-up">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
