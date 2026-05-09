import { Link, useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center px-6">
      <div className="text-center max-w-md animate-slide-up">
        {/* Glowing 404 */}
        <div className="relative mb-8">
          <p className="text-[120px] font-extrabold text-surface-800 leading-none select-none">404</p>
          <p className="absolute inset-0 text-[120px] font-extrabold text-gradient leading-none opacity-30 blur-sm select-none">404</p>
        </div>

        <h1 className="text-2xl font-bold text-white mb-3">Page not found</h1>
        <p className="text-slate-400 mb-8 leading-relaxed">
          Looks like you wandered off campus. The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate(-1)} className="btn-secondary">
            ← Go Back
          </button>
          <Link to="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>

        {/* Decorative dots */}
        <div className="mt-12 flex justify-center gap-2 opacity-30">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={`rounded-full bg-primary-500 ${i === 2 ? 'w-3 h-3' : 'w-2 h-2 mt-0.5'}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
