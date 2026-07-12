import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { HiUsers, HiPlus, HiTrash, HiUserCircle, HiPencil } from 'react-icons/hi';

export default function UserManagement() {
  const { addToast } = useNotifications();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form states
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Viewer', status: 'Active' });
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get('/users');
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setFormData({ name: '', email: '', password: '', role: 'Viewer', status: 'Active' });
    setError('');
    setAddOpen(true);
  };

  const handleOpenEdit = (u) => {
    setSelectedUser(u);
    setFormData({ name: u.name, email: u.email, password: '', role: u.role, status: u.status });
    setError('');
    setEditOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setActionLoading(true);
    try {
      const res = await API.post('/users', formData);
      if (res.data.success) {
        setAddOpen(false);
        addToast('User Created', `Successfully created user account for ${formData.email}.`, 'Success');
        fetchUsers();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setActionLoading(true);
    try {
      const res = await API.put(`/users/${selectedUser._id}`, {
        name: formData.name,
        role: formData.role,
        status: formData.status
      });
      if (res.data.success) {
        setEditOpen(false);
        addToast('User Updated', 'User specifications were successfully updated.', 'Success');
        fetchUsers();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user details.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return;
    try {
      const res = await API.delete(`/users/${id}`);
      if (res.data.success) {
        addToast('User Deleted', 'Successfully purged user account credentials.', 'Success');
        fetchUsers();
      }
    } catch (err) {
      addToast('Deletion Failed', err.response?.data?.message || 'Action aborted.', 'Alert');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <HiUsers className="text-cyan-500" />
            <span>User Accounts Control</span>
          </h1>
          <p className="text-sm text-neutral-500">Manage user authorization parameters, role alignments, and statuses</p>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-md transition-all self-start"
        >
          <HiPlus /> Invite User
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-neutral-200 dark:bg-neutral-900 animate-pulse rounded-lg"></div>
          ))}
        </div>
      ) : (
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 rounded-xl overflow-hidden shadow-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-950/40 text-neutral-500 font-bold uppercase tracking-wider">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role Designation</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-850">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-neutral-100/20 dark:hover:bg-neutral-900/20 transition-colors">
                  <td className="px-6 py-4 font-bold flex items-center gap-2 text-neutral-900 dark:text-neutral-200">
                    <HiUserCircle className="text-xl text-neutral-500" />
                    <span>{u.name}</span>
                  </td>
                  <td className="px-6 py-4 font-mono text-neutral-500">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold border border-cyan-500/10 bg-cyan-500/5 text-cyan-400">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold border
                      ${u.status === 'Active' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                        u.status === 'Pending' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                        'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-3 text-sm">
                      <button 
                        onClick={() => handleOpenEdit(u)}
                        className="text-neutral-400 hover:text-yellow-500 transition-colors" 
                        title="Edit Role/Status"
                      >
                        <HiPencil />
                      </button>
                      <button 
                        onClick={() => handleDelete(u._id)}
                        className="text-neutral-400 hover:text-red-500 transition-colors" 
                        title="Delete User"
                      >
                        <HiTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invite Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-4">Invite New User</h3>
            {error && <div className="mb-4 rounded-lg bg-red-950/40 border border-red-800 p-2.5 text-[10px] text-red-200 text-center">{error}</div>}

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-neutral-500 font-semibold block mb-1">Full Name</label>
                <input 
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  placeholder="Full Name"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-500 font-semibold block mb-1">Email</label>
                <input 
                  type="email" required value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  placeholder="name@console.com"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-500 font-semibold block mb-1">Password</label>
                <input 
                  type="password" required value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  placeholder="password"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-500 font-semibold block mb-1">Assign Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-355 focus:outline-none"
                >
                  <option value="Viewer">Viewer (Read-only)</option>
                  <option value="Cloud Engineer">Cloud Engineer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <button type="button" onClick={() => setAddOpen(false)} className="rounded-lg border border-neutral-300 dark:border-neutral-850 px-4 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800">Cancel</button>
                <button type="submit" disabled={actionLoading} className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-semibold text-white">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-955 dark:text-white mb-4">Edit User Permissions</h3>
            {error && <div className="mb-4 rounded-lg bg-red-955/40 border border-red-800 p-2.5 text-[10px] text-red-200 text-center">{error}</div>}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-neutral-500 block mb-1">Full Name</label>
                <input 
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-500 block mb-1">Assign Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-355 focus:outline-none"
                >
                  <option value="Viewer">Viewer (Read-only)</option>
                  <option value="Cloud Engineer">Cloud Engineer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-neutral-500 block mb-1">User Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-355 focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <button type="button" onClick={() => setEditOpen(false)} className="rounded-lg border border-neutral-300 dark:border-neutral-850 px-4 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800">Cancel</button>
                <button type="submit" disabled={actionLoading} className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-semibold text-white">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
