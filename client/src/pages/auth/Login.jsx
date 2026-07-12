import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiMail, HiLockClosed } from 'react-icons/hi';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('expired')) {
      setError('Your session has expired. Please log in again.');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      if (data.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed. Please check credentials.';
      setError(errMsg);
      
      // If user register is pending verification
      if (err.response?.data?.unverified) {
        setTimeout(() => {
          navigate(`/auth/verify-otp?email=${encodeURIComponent(email)}`);
        }, 1500);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white">Sign In to Console</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Enter credentials to manage your optimization dashboards
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-lg bg-red-950/40 border border-red-800 p-3 text-center text-xs text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div>
          <label className="block text-xs font-semibold text-neutral-300">Email Address</label>
          <div className="relative mt-2">
            <HiMail className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              placeholder="admin@console.com"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-neutral-300">Password</label>
            <Link to="/auth/forgot-password" className="text-xs font-semibold text-cyan-500 hover:text-cyan-400">
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-2">
            <HiLockClosed className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-cyan-600 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/25 transition-all flex items-center justify-center"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-neutral-400">
        Don't have an account?{' '}
        <Link to="/auth/register" className="font-semibold text-cyan-500 hover:text-cyan-400">
          Create one now
        </Link>
      </p>
    </div>
  );
}
