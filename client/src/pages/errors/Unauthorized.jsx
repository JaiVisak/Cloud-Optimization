import { Link } from 'react-router-dom';
import { HiShieldExclamation, HiArrowLeft } from 'react-icons/hi';

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 text-white p-4">
      <HiShieldExclamation className="text-6xl text-red-500 mb-6" />
      <h1 className="text-2xl font-black mb-2">Access Denied</h1>
      <p className="text-xs text-neutral-500 mb-8 max-w-xs text-center leading-4">
        Your role designation does not possess sufficient security privileges to query this management panel.
      </p>
      
      <Link 
        to="/dashboard" 
        className="flex items-center gap-2 rounded-lg border border-neutral-800 px-6 py-2.5 text-xs font-semibold hover:bg-neutral-900 transition-colors"
      >
        <HiArrowLeft />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
}
