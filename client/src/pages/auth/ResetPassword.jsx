import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../../services/api';
import { HiLockClosed } from 'react-icons/hi';

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await API.post('/auth/reset-password', { email, code, newPassword });
      if (res.data.success) {
        setSuccess('Password updated successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/auth/login');
        }, 1800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed. Check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white">Create New Password</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Enter reset code and your new credentials below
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
          <label className="block text-xs font-semibold text-neutral-300">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mt-2 rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 px-4 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300">6-Digit Reset Code</label>
          <input
            type="text"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className="w-full mt-2 text-center tracking-widest text-lg font-bold rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
            placeholder="000000"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300">New Password</label>
          <div className="relative mt-2">
            <HiLockClosed className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-950/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              placeholder="Min 6 characters"
              minLength={6}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || code.length < 6}
          className="w-full rounded-lg bg-cyan-600 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/25 transition-all flex items-center justify-center disabled:opacity-50"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            'Reset Password'
          )}
        </button>
      </form>
    </div>
  );
}
