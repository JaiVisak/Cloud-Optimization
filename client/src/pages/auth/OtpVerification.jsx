import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function OtpVerification() {
  const { verifyOtp } = useAuth();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    } else {
      setError('Missing email address. Redirecting to login...');
      setTimeout(() => {
        navigate('/auth/login');
      }, 2000);
    }
  }, [searchParams, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const data = await verifyOtp(email, code);
      if (data.success) {
        setSuccess('Email verified successfully! Logging you in...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please check the code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white">Verify Your Email</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Enter the 6-digit verification code sent to <strong className="text-neutral-200">{email}</strong>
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
          <label className="block text-xs font-semibold text-neutral-300 text-center mb-4">
            6-Digit Verification Code
          </label>
          <input
            type="text"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} // only digits
            className="w-full text-center tracking-widest text-2xl font-extrabold rounded-lg border border-neutral-800 bg-neutral-950/60 py-3 text-white placeholder-neutral-700 focus:border-cyan-500 focus:outline-none"
            placeholder="000000"
          />
        </div>

        <button
          type="submit"
          disabled={loading || code.length < 6}
          className="w-full rounded-lg bg-cyan-600 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/25 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            'Verify Email'
          )}
        </button>
      </form>
    </div>
  );
}
