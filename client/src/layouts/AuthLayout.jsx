import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthLayout() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-950 text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent"></div>
      </div>
    );
  }

  // Redirect to dashboard if already logged in
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-950 px-4 py-12">
      {/* Decorative premium gradients */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-900/20 blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-violet-900/20 blur-3xl"></div>
      
      <div className="relative z-10 w-full max-w-md">
        <div className="glass border border-neutral-800 bg-neutral-900/40 p-8 shadow-2xl rounded-2xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
