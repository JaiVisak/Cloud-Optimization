import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  HiCloud, HiHome, HiServer, HiTrendingUp, HiLightningBolt, HiCreditCard, 
  HiDocumentReport, HiBell, HiUser, HiCog, HiUsers, HiOutlineLogout, 
  HiMenuAlt2, HiSun, HiMoon, HiExclamation, HiCheckCircle, HiChevronDown
} from 'react-icons/hi';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, toasts, removeToast, markAsRead, markAllRead } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notiOpen, setNotiOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Route protection
  if (!user) {
    return <Outlet />; // Route guards handle redirect, layout will unmount anyway
  }

  const handleLogoutClick = () => {
    logout();
    navigate('/auth/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: HiHome },
    { name: 'Cloud Resources', path: '/resources', icon: HiServer },
    { name: 'Monitoring', path: '/monitoring', icon: HiTrendingUp },
    { name: 'AI Optimization', path: '/optimization', icon: HiLightningBolt },
    { name: 'Billing', path: '/billing', icon: HiCreditCard },
    { name: 'Reports', path: '/reports', icon: HiDocumentReport },
    { name: 'Users', path: '/users', icon: HiUsers, roles: ['Admin'] },
    { name: 'Settings', path: '/settings', icon: HiCog },
  ];

  return (
    <div className={`min-h-screen font-sans flex transition-colors duration-200 ${theme === 'dark' ? 'bg-neutral-950 text-neutral-100' : 'bg-neutral-50 text-neutral-800'}`}>
      
      {/* 1. Sidebar */}
      <aside className={`fixed top-0 bottom-0 left-0 z-30 flex flex-col border-r shadow-lg transition-all duration-300
        ${sidebarOpen ? 'w-64' : 'w-20'} 
        ${theme === 'dark' ? 'bg-neutral-900 border-neutral-800 shadow-neutral-950/40' : 'bg-white border-neutral-200 shadow-neutral-200/50'}`}>
        
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 px-6 border-b border-neutral-200 dark:border-neutral-800">
          <HiCloud className="text-3xl text-cyan-500 shrink-0" />
          {sidebarOpen && <span className="font-bold text-lg text-cyan-600 dark:text-cyan-400 truncate">AI Cloud Opt</span>}
        </div>

        {/* Navigation list */}
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {navItems.map((item) => {
            // Check roles
            if (item.roles && !item.roles.includes(user.role)) return null;

            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium transition-all group relative
                  ${isActive 
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/25' 
                    : 'text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100'}`}
              >
                <Icon className="text-xl shrink-0" />
                {sidebarOpen && <span>{item.name}</span>}
                
                {/* Tooltip for collapsed mode */}
                {!sidebarOpen && (
                  <span className="absolute left-16 scale-0 rounded bg-neutral-900 dark:bg-neutral-800 p-2 text-xs text-white group-hover:scale-100 transition-transform duration-200 z-50 border border-neutral-700 whitespace-nowrap shadow-lg">
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User context footer */}
        <div className="border-t border-neutral-200 dark:border-neutral-800 p-4">
          <div className="flex items-center gap-3 truncate">
            <div className="h-10 w-10 shrink-0 rounded-full bg-cyan-900/50 flex items-center justify-center font-bold text-cyan-400 border border-cyan-500">
              {user.name.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1 truncate">
                <p className="text-xs font-semibold truncate leading-4">{user.name}</p>
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{user.role}</p>
              </div>
            )}
            {sidebarOpen && (
              <button 
                onClick={handleLogoutClick}
                className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-red-500 transition-colors"
                title="Log Out"
              >
                <HiOutlineLogout className="text-lg" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* 2. Main Content Wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? 'pl-64' : 'pl-20'}`}>
        
        {/* Top Navbar */}
        <header className={`sticky top-0 z-20 flex h-16 items-center justify-between px-6 border-b backdrop-blur-md
          ${theme === 'dark' ? 'bg-neutral-950/80 border-neutral-800' : 'bg-neutral-50/85 border-neutral-200'}`}>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              aria-label="Toggle Sidebar"
            >
              <HiMenuAlt2 className="text-xl" />
            </button>
            
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-neutral-500">
              <span>Console / <span className="text-cyan-500 capitalize">{location.pathname.split('/')[1] || 'Dashboard'}</span></span>
              {/* Optional AWS Badge placeholder that can be hooked up to state */}
              <span className="ml-4 px-2 py-1 bg-green-500/10 text-green-500 border border-green-500/20 rounded-md flex items-center gap-1">
                <HiCheckCircle /> AWS Connected
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-lg p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
            >
              {theme === 'dark' ? <HiSun className="text-xl text-yellow-500" /> : <HiMoon className="text-xl text-indigo-600" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => { setNotiOpen(!notiOpen); setProfileDropdownOpen(false); }}
                className="relative rounded-lg p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              >
                <HiBell className="text-xl" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-neutral-50 dark:ring-neutral-950">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {notiOpen && (
                <div className={`absolute right-0 mt-3 w-80 rounded-xl border p-4 shadow-xl z-50
                  ${theme === 'dark' ? 'bg-neutral-900 border-neutral-800 shadow-neutral-950/60' : 'bg-white border-neutral-200 shadow-neutral-300/40'}`}>
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 mb-2">
                    <span className="font-bold text-sm">Notifications ({unreadCount})</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllRead} 
                        className="text-xs text-cyan-500 hover:text-cyan-400 font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-xs text-neutral-500">
                        No notifications
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((noti) => (
                        <div 
                          key={noti._id} 
                          onClick={() => markAsRead(noti._id)}
                          className={`p-2.5 rounded-lg text-xs cursor-pointer border transition-colors
                            ${noti.read 
                              ? 'bg-transparent border-transparent text-neutral-500' 
                              : 'bg-cyan-500/5 border-cyan-500/10 text-neutral-900 dark:text-neutral-100'}`}
                        >
                          <div className="flex justify-between items-start gap-1">
                            <span className="font-bold">{noti.title}</span>
                            <span className="text-[9px] text-neutral-400 shrink-0">
                              {new Date(noti.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="mt-1 text-neutral-500 dark:text-neutral-400 leading-4">{noti.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="mt-3 pt-2 text-center border-t border-neutral-200 dark:border-neutral-800">
                    <Link to="/notifications" onClick={() => setNotiOpen(false)} className="text-xs font-bold text-cyan-500 hover:text-cyan-400">
                      View All Notifications
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => { setProfileDropdownOpen(!profileDropdownOpen); setNotiOpen(false); }}
                className="flex items-center gap-2 rounded-lg p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <HiChevronDown className="text-sm text-neutral-500" />
              </button>

              {profileDropdownOpen && (
                <div className={`absolute right-0 mt-3 w-48 rounded-xl border p-2 shadow-xl z-50
                  ${theme === 'dark' ? 'bg-neutral-900 border-neutral-800 shadow-neutral-950/60' : 'bg-white border-neutral-200 shadow-neutral-300/40'}`}>
                  <Link
                    to="/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <HiUser className="text-base text-neutral-400" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <HiCog className="text-base text-neutral-400" />
                    <span>Settings</span>
                  </Link>
                  <div className="border-t border-neutral-200 dark:border-neutral-800 my-1"></div>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); handleLogoutClick(); }}
                    className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors text-left"
                  >
                    <HiOutlineLogout className="text-base" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* 3. Main Outlet Container */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* 4. Ephemeral Toasts Alerts Display Overlay */}
      <div className="fixed bottom-6 right-6 space-y-3 z-50 w-full max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-xl border p-4 shadow-xl text-xs backdrop-blur-md animate-slide-in
              ${toast.type === 'Alert'
                ? 'bg-red-950/80 border-red-800 text-red-100'
                : 'bg-neutral-900/90 border-neutral-800 text-neutral-100'}`}
          >
            {toast.type === 'Alert' ? (
              <HiExclamation className="text-red-500 text-xl shrink-0" />
            ) : (
              <HiCheckCircle className="text-green-400 text-xl shrink-0" />
            )}
            <div className="flex-1">
              <h4 className="font-bold leading-4">{toast.title}</h4>
              <p className="mt-1 text-neutral-400 leading-4">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}
