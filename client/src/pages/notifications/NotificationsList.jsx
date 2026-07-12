import API from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { HiBell, HiTrash, HiCheck, HiOutlineInbox } from 'react-icons/hi2';

export default function NotificationsList() {
  const { notifications, markAsRead, markAllRead, deleteNotification } = useNotifications();

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <HiBell className="text-cyan-500" />
            <span>Alerts & Notifications</span>
          </h1>
          <p className="text-sm text-neutral-500">Review real-time system alerts, success updates, and audit triggers</p>
        </div>

        {notifications.some(n => !n.read) && (
          <button 
            onClick={markAllRead}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 px-4 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <HiCheck /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-neutral-200 dark:border-neutral-850 rounded-2xl">
          <HiOutlineInbox className="text-4xl text-neutral-600 mx-auto" />
          <h3 className="mt-4 text-sm font-bold text-neutral-300">No notifications</h3>
          <p className="mt-1 text-xs text-neutral-500">Your notifications feed is currently empty.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((noti) => (
            <div 
              key={noti._id} 
              className={`flex justify-between items-start gap-4 rounded-xl border p-4 text-xs transition-colors
                ${noti.read 
                  ? 'bg-neutral-100/10 border-neutral-200 dark:bg-neutral-900/10 dark:border-neutral-850 text-neutral-500' 
                  : 'bg-cyan-500/5 border-cyan-500/10 text-neutral-950 dark:text-neutral-100'}`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${noti.read ? 'bg-neutral-600' : 'bg-cyan-500'}`}></span>
                  <span className="font-bold text-sm">{noti.title}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border uppercase
                    ${noti.type === 'Alert' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                      noti.type === 'Success' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                      'bg-neutral-800 border-neutral-700 text-neutral-400'}`}>
                    {noti.type}
                  </span>
                </div>
                <p className="leading-5 text-neutral-500 dark:text-neutral-400">{noti.message}</p>
                <span className="text-[9px] text-neutral-400 block">
                  {new Date(noti.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex gap-2">
                {!noti.read && (
                  <button 
                    onClick={() => markAsRead(noti._id)}
                    className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 hover:text-cyan-500 text-neutral-400 transition-colors"
                    title="Mark as Read"
                  >
                    <HiCheck />
                  </button>
                )}
                <button 
                  onClick={() => deleteNotification(noti._id)}
                  className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 hover:text-red-500 text-neutral-400 transition-colors"
                  title="Delete"
                >
                  <HiTrash />
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
