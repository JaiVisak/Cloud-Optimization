import { Link } from 'react-router-dom';
import { HiCloud, HiArrowRight } from 'react-icons/hi';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 text-white p-4">
      <HiCloud className="text-6xl text-cyan-500 mb-6 animate-pulse" />
      <h1 className="text-4xl font-black mb-2">404 - Console Path Lost</h1>
      <p className="text-xs text-neutral-500 mb-8 max-w-sm text-center">
        The resource module you are attempting to query is not registered or has been decommissioned from active clusters.
      </p>
      
      <Link 
        to="/" 
        className="flex items-center gap-2 rounded-lg bg-cyan-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500 shadow-md transition-colors"
      >
        <span>Back to Console Home</span>
        <HiArrowRight />
      </Link>
    </div>
  );
}
