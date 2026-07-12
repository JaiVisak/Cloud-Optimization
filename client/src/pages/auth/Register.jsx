import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiUser, HiMail, HiLockClosed } from 'react-icons/hi';

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Viewer');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const data = await register(name, email, password, role);
      if (data.success) {
        setSuccess('Registration success! Redirecting to verify OTP code...');
        setTimeout(() => {
          navigate(`/auth/verify-otp?email=${encodeURIComponent(email)}`);
        }, 1800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white">Create Account</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Sign up to access the cloud optimization platform
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-lg bg-red-950/40 border border-red-800 p-3 text-center text-xs text-red-200">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 rounded-lg bg-green-950/40 border border-green-800 p-3 text-center text-xs text-green-200">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-neutral-300">Full Name</label>
          <div className="relative mt-2">
            <HiUser className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              placeholder="John Doe"
            />
          </div>
        </div>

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
              placeholder="john@example.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300">Password</label>
          <div className="relative mt-2">
            <HiLockClosed className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              placeholder="Min 6 characters"
              minLength={6}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300">Default Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full mt-2 rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 px-3 text-sm text-neutral-300 focus:border-cyan-500 focus:outline-none"
          >
            <option value="Viewer">Viewer (Read-only)</option>
            <option value="Cloud Engineer">Cloud Engineer (Manage resources)</option>
            <option value="Admin">Admin (Full privileges)</option>
          </select>
          <p className="mt-1 text-[10px] text-neutral-500">
            Note: The very first user created in the database automatically receives Admin role.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-cyan-600 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/25 transition-all flex items-center justify-center"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            'Register'
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-neutral-400">
        Already have an account?{' '}
        <Link to="/auth/login" className="font-semibold text-cyan-500 hover:text-cyan-400">
          Sign in
        </Link>
      </p>
    </div>
  );
}
