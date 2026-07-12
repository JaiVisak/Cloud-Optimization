import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { HiMail } from 'react-icons/hi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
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
      const res = await API.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setSuccess('Password reset code sent! Redirecting...');
        setTimeout(() => {
          navigate(`/auth/reset-password?email=${encodeURIComponent(email)}`);
        }, 1800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset request failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white">Reset Password</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Enter your registered email address to receive password reset OTP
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
              placeholder="user@example.com"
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
            'Send Reset Code'
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-neutral-400">
        Back to{' '}
        <Link to="/auth/login" className="font-semibold text-cyan-500 hover:text-cyan-400">
          Sign in
        </Link>
      </p>
    </div>
  );
}
