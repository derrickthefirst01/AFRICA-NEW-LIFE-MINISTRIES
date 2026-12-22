import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

function AccessDenied() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-red/10 text-brand-red">
          <ShieldAlert size={26} aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold text-brand-navy">Access restricted</h1>
        <p className="mt-2 text-sm leading-6 text-ink/60">
          Your account does not have permission to view this section. Contact a super admin if you believe this is a
          mistake.
        </p>
        <Link to="/admin" className="btn-primary mt-6">
          Return to dashboard
        </Link>
      </div>
    </div>
  );
}

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-cream">
        <Loading full label="Checking your session…" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="bg-brand-cream">
        <AccessDenied />
      </div>
    );
  }

  return children;
}
