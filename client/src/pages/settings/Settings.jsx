import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { HiCog, HiShieldCheck, HiOutlineSparkles, HiServer } from 'react-icons/hi';

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { addToast } = useNotifications();
  const [loading, setLoading] = useState(false);

  const [settings, setSettings] = useState({
    language: user?.settings?.language || 'en',
    theme: user?.settings?.theme || 'dark',
    emailAlerts: user?.settings?.emailAlerts ?? true,
    cloudProvider: user?.settings?.cloudProvider || 'All',
    aiAutoOptimize: user?.settings?.aiAutoOptimize ?? false,
    backupSchedule: user?.settings?.backupSchedule || 'Daily'
  });

  const [awsCreds, setAwsCreds] = useState({ accessKey: 'AKIAIOSFODNN7EXAMPLE', secretKey: '••••••••••••••••••••••••••••••••' });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateProfile({ settings });
      if (res.success) {
        addToast('Settings Saved', 'Application preferences have been successfully synchronized.', 'Success');
      }
    } catch (err) {
      addToast('Error', 'Failed to update preferences.', 'Alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <HiCog className="text-cyan-500" />
          <span>Console Configuration</span>
        </h1>
        <p className="text-sm text-neutral-500">Edit general preference tags, notification schedules, and provider connections</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Preference options */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl lg:col-span-2">
          <form onSubmit={handleSave} className="space-y-6">
            
            <div className="space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <HiShieldCheck className="text-cyan-500" />
                <span>Monitoring Alerts & Notifications</span>
              </h3>
              
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold block text-neutral-800 dark:text-neutral-200">Email Notifications Alerts</span>
                  <span className="text-[10px] text-neutral-500">Dispatch SMTP notification messages when CPU spikes exceed 88%</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={settings.emailAlerts}
                  onChange={(e) => setSettings({ ...settings, emailAlerts: e.target.checked })}
                  className="rounded bg-neutral-800 border-neutral-700 text-cyan-500 focus:ring-cyan-500"
                />
              </div>
            </div>

            <div className="border-t border-neutral-200 dark:border-neutral-850 pt-6 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <HiOutlineSparkles className="text-yellow-500" />
                <span>AI Automated Optimization</span>
              </h3>

              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold block text-neutral-800 dark:text-neutral-200">Auto Right-Sizing Execution</span>
                  <span className="text-[10px] text-neutral-500">Automatically apply accepted resizing proposals (simulated schedule)</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={settings.aiAutoOptimize}
                  onChange={(e) => setSettings({ ...settings, aiAutoOptimize: e.target.checked })}
                  className="rounded bg-neutral-800 border-neutral-700 text-cyan-500 focus:ring-cyan-500"
                />
              </div>
            </div>

            <div className="border-t border-neutral-200 dark:border-neutral-850 pt-6 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <HiServer className="text-indigo-500" />
                <span>Default Provider Target Scope</span>
              </h3>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-neutral-500 block mb-1">Target Cloud Provider</label>
                  <select
                    value={settings.cloudProvider}
                    onChange={(e) => setSettings({ ...settings, cloudProvider: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  >
                    <option value="All">All Providers</option>
                    <option value="AWS">AWS Scope Only</option>
                    <option value="Azure">Azure Scope Only</option>
                    <option value="GCP">GCP Scope Only</option>
                  </select>
                </div>

                <div>
                  <label className="text-neutral-500 block mb-1">Telemetry Backup Cycle</label>
                  <select
                    value={settings.backupSchedule}
                    onChange={(e) => setSettings({ ...settings, backupSchedule: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  >
                    <option value="Daily">Daily Sync</option>
                    <option value="Weekly">Weekly Sync</option>
                    <option value="Monthly">Monthly Sync</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                {loading ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>

          </form>
        </div>

        {/* Credentials mock panel */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl space-y-4 text-xs h-fit">
          <h3 className="font-bold text-sm text-neutral-900 dark:text-white">Cloud Provider Credentials</h3>
          <p className="text-neutral-500 leading-4">Manage mock authentication secret keys connecting to AWS API gateways.</p>
          
          <div className="space-y-3 pt-2">
            <div>
              <span className="text-neutral-500 block mb-1">AWS Access Key ID</span>
              <input 
                type="text" value={awsCreds.accessKey} 
                onChange={(e) => setAwsCreds({ ...awsCreds, accessKey: e.target.value })}
                className="w-full text-xs font-mono rounded bg-neutral-100 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 py-1.5 px-2 text-neutral-400 focus:outline-none"
              />
            </div>
            <div>
              <span className="text-neutral-500 block mb-1">AWS Secret Access Key</span>
              <input 
                type="password" value={awsCreds.secretKey} 
                onChange={(e) => setAwsCreds({ ...awsCreds, secretKey: e.target.value })}
                className="w-full text-xs font-mono rounded bg-neutral-100 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 py-1.5 px-2 text-neutral-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
