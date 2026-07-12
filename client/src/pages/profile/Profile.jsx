import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { HiUser, HiMail, HiShieldCheck } from 'react-icons/hi';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { addToast } = useNotifications();
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateProfile({ name });
      if (res.success) {
        addToast('Profile Updated', 'Personal profile names have been updated.', 'Success');
      }
    } catch (err) {
      addToast('Update Failed', 'Failed to update user profile parameters.', 'Alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <HiUser className="text-cyan-500" />
          <span>My Profile Account</span>
        </h1>
        <p className="text-sm text-neutral-500">Edit account settings and review operational privileges</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl space-y-6 lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div>
              <label className="text-xs text-neutral-500 block mb-1">Full Name</label>
              <input 
                type="text" required value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-500 block mb-1">Email Address (Read-only)</label>
              <div className="relative">
                <HiMail className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-600" />
                <input 
                  type="email" disabled value={user?.email || ''}
                  className="w-full text-xs rounded-lg border border-neutral-200 dark:border-neutral-850 bg-neutral-100/40 dark:bg-neutral-950/40 py-2 pl-10 pr-3 text-neutral-500 cursor-not-allowed focus:outline-none"
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              {loading ? 'Saving...' : 'Update Profile'}
            </button>
            
          </form>
        </div>

        {/* Security Role Scope panel */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl text-xs space-y-4 h-fit">
          <h3 className="font-bold text-sm flex items-center gap-1.5"><HiShieldCheck className="text-cyan-500" /> Role Security Privilege</h3>
          
          <div className="space-y-3 pt-2">
            <div>
              <span className="text-neutral-500 block">User Access Level</span>
              <strong className="text-neutral-900 dark:text-neutral-200 text-sm font-black block mt-0.5">{user?.role}</strong>
            </div>
            <div>
              <span className="text-neutral-500 block">Verification Status</span>
              <strong className="text-green-500 text-[10px] font-bold uppercase block mt-0.5">ACTIVE VERIFIED</strong>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
