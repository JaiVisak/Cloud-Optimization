import { Outlet, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { HiCloud, HiSun, HiMoon } from 'react-icons/hi';

export default function PublicLayout() {
  const { theme, toggleTheme } = useTheme();
  const { token } = useAuth();

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-neutral-950 text-neutral-100' : 'bg-neutral-50 text-neutral-900'} transition-colors duration-250`}>
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between p-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-cyan-600 dark:text-cyan-400">
            <HiCloud className="text-3xl" />
            <span>AI Cloud Console</span>
          </Link>
          
          <nav className="flex items-center gap-6">
            <button
              onClick={toggleTheme}
              className="rounded-lg p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <HiSun className="text-xl" /> : <HiMoon className="text-xl" />}
            </button>
            
            {token ? (
              <Link
                to="/dashboard"
                className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500 shadow-md transition-colors"
              >
                Go to Console
              </Link>
            ) : (
              <div className="flex gap-4">
                <Link
                  to="/auth/login"
                  className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-4 py-2 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/auth/register"
                  className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500 shadow-md transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900/60 py-8 mt-20">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-neutral-500 dark:text-neutral-400">
          <p>© 2026 AI Cloud Optimization Management System. Powered by MERN & FastAPI.</p>
        </div>
      </footer>
    </div>
  );
}
