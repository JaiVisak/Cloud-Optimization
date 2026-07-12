import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  HiSearch, HiFilter, HiPlus, HiTrash, HiPencil, HiEye, 
  HiChevronLeft, HiChevronRight, HiCheckCircle, HiBan
} from 'react-icons/hi';

export default function ResourceList() {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [provider, setProvider] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  
  // Selected resource state
  const [selectedResource, setSelectedResource] = useState(null);
  
  // Form fields state
  const [formData, setFormData] = useState({
    name: '',
    provider: 'AWS',
    type: 'VM',
    region: 'us-east-1',
    instanceType: 't3.medium',
    costPerHour: 0.0416,
    cpu: 2,
    ram: 4,
    storage: 50,
    bandwidth: 100,
    department: 'Engineering'
  });

  const [formError, setFormError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 8,
        search,
        provider,
        type,
        status,
        department
      });

      const res = await API.get(`/resources?${params.toString()}`);
      if (res.data.success) {
        setResources(res.data.resources);
        setTotalPages(res.data.pagination.pages || 1);
      }
    } catch (err) {
      console.error('Error fetching resources:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [page, provider, type, status, department]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchResources();
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      provider: 'AWS',
      type: 'VM',
      region: 'us-east-1',
      instanceType: 't3.medium',
      costPerHour: 0.0416,
      cpu: 2,
      ram: 4,
      storage: 50,
      bandwidth: 100,
      department: 'Engineering'
    });
    setFormError('');
    setAddModalOpen(true);
  };

  const handleOpenEdit = (res) => {
    setSelectedResource(res);
    setFormData({
      name: res.name,
      provider: res.provider,
      type: res.type,
      region: res.region,
      instanceType: res.instanceType,
      costPerHour: res.costPerHour,
      cpu: res.specifications?.cpu || 2,
      ram: res.specifications?.ram || 4,
      storage: res.specifications?.storage || 50,
      bandwidth: res.specifications?.bandwidth || 100,
      department: res.department
    });
    setFormError('');
    setEditModalOpen(true);
  };

  const handleOpenDelete = (res) => {
    setSelectedResource(res);
    setDeleteModalOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionLoading(true);
    try {
      const payload = {
        ...formData,
        specifications: {
          cpu: formData.cpu,
          ram: formData.ram,
          storage: formData.storage,
          bandwidth: formData.bandwidth
        }
      };

      const res = await API.post('/resources', payload);
      if (res.data.success) {
        setAddModalOpen(false);
        fetchResources();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create resource.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionLoading(true);
    try {
      const payload = {
        ...formData,
        specifications: {
          cpu: formData.cpu,
          ram: formData.ram,
          storage: formData.storage,
          bandwidth: formData.bandwidth
        }
      };

      const res = await API.put(`/resources/${selectedResource._id}`, payload);
      if (res.data.success) {
        setEditModalOpen(false);
        fetchResources();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update resource.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSubmit = async () => {
    setActionLoading(true);
    try {
      const res = await API.delete(`/resources/${selectedResource._id}`);
      if (res.data.success) {
        setDeleteModalOpen(false);
        fetchResources();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const hasWriteAccess = user && (user.role === 'Admin' || user.role === 'Cloud Engineer');
  const isAdmin = user && user.role === 'Admin';

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black">Cloud Resource Inventory</h1>
          <p className="text-sm text-neutral-500">Search and manage cloud virtual components, databases, and buckets</p>
        </div>
        {hasWriteAccess && (
          <button 
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-md transition-all self-start"
          >
            <HiPlus /> Add Resource
          </button>
        )}
      </div>

      {/* Filters & Search panel */}
      <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-4 rounded-xl">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          <div className="relative">
            <HiSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
            <input 
              type="text" 
              placeholder="Search resource..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 py-2 pl-9 pr-4 text-neutral-300 placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <select 
            value={provider} 
            onChange={(e) => { setProvider(e.target.value); setPage(1); }}
            className="text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 py-2 px-3 text-neutral-400 focus:outline-none"
          >
            <option value="">All Providers</option>
            <option value="AWS">AWS</option>
            <option value="Azure">Azure</option>
            <option value="GCP">GCP</option>
          </select>

          <select 
            value={type} 
            onChange={(e) => { setType(e.target.value); setPage(1); }}
            className="text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 py-2 px-3 text-neutral-400 focus:outline-none"
          >
            <option value="">All Types</option>
            <option value="VM">Virtual Machine</option>
            <option value="Container">Container</option>
            <option value="Storage">Storage Volume</option>
            <option value="Network">Networking Adapter</option>
          </select>

          <select 
            value={status} 
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 py-2 px-3 text-neutral-400 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Running">Running</option>
            <option value="Stopped">Stopped</option>
          </select>

          <div className="flex gap-2">
            <select 
              value={department} 
              onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
              className="flex-1 text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 py-2 px-3 text-neutral-400 focus:outline-none"
            >
              <option value="">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Finance">Finance</option>
              <option value="Operations">Operations</option>
              <option value="Marketing">Marketing</option>
            </select>

            <button 
              type="submit"
              className="bg-cyan-600/10 text-cyan-500 border border-cyan-500/20 hover:bg-cyan-600/20 px-3 rounded-lg text-xs font-bold transition-all"
            >
              Apply
            </button>
          </div>

        </form>
      </div>

      {/* Main Table view / Loader */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-14 bg-neutral-200 dark:bg-neutral-900 animate-pulse rounded-lg"></div>
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-neutral-800 rounded-2xl">
          <HiBan className="text-4xl text-neutral-600 mx-auto" />
          <h3 className="mt-4 text-sm font-bold text-neutral-300">No resources found</h3>
          <p className="mt-1 text-xs text-neutral-500">Adjust filters or create a new resource above.</p>
        </div>
      ) : (
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 rounded-xl overflow-hidden shadow-lg">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-950/40 text-neutral-500 uppercase font-black tracking-wider">
                <th className="px-6 py-4">Resource Name</th>
                <th className="px-6 py-4">Provider</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Instance / Size</th>
                <th className="px-6 py-4">Cost / Hr</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {resources.map((res) => (
                <tr key={res._id} className="hover:bg-neutral-100/40 dark:hover:bg-neutral-900/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-neutral-900 dark:text-neutral-200">
                    <Link to={`/resources/${res._id}`} className="hover:text-cyan-500 hover:underline">
                      {res.name}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border
                      ${res.provider === 'AWS' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                        res.provider === 'Azure' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                        'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                      {res.provider}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-neutral-400 font-semibold">{res.type}</td>
                  <td className="px-6 py-4 font-mono text-neutral-500 dark:text-neutral-400">{res.instanceType}</td>
                  <td className="px-6 py-4 font-bold text-neutral-900 dark:text-neutral-200">${res.costPerHour.toFixed(3)}</td>
                  <td className="px-6 py-4 text-neutral-400 font-semibold">{res.department}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold
                      ${res.status === 'Running' ? 'bg-green-500/10 text-green-400' : 'bg-neutral-800 text-neutral-400'}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${res.status === 'Running' ? 'bg-green-400 animate-ping' : 'bg-neutral-500'}`}></span>
                      {res.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-3 text-sm">
                      <Link to={`/resources/${res._id}`} className="text-neutral-400 hover:text-cyan-500 transition-colors" title="View details">
                        <HiEye />
                      </Link>
                      {hasWriteAccess && (
                        <button 
                          onClick={() => handleOpenEdit(res)}
                          className="text-neutral-400 hover:text-yellow-500 transition-colors" 
                          title="Edit"
                        >
                          <HiPencil />
                        </button>
                      )}
                      {isAdmin && (
                        <button 
                          onClick={() => handleOpenDelete(res)}
                          className="text-neutral-400 hover:text-red-500 transition-colors" 
                          title="Delete"
                        >
                          <HiTrash />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {/* Pagination controls */}
          <div className="flex items-center justify-between border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-950/40 p-4">
            <span className="text-xs text-neutral-500">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 disabled:opacity-50 transition-colors"
              >
                <HiChevronLeft />
              </button>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 disabled:opacity-50 transition-colors"
              >
                <HiChevronRight />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL DIALOGS ================= */}

      {/* 1. Add Resource Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-4">Add Cloud Resource</h3>
            
            {formError && (
              <div className="mb-4 rounded-lg bg-red-950/40 border border-red-800 p-3 text-xs text-red-200 text-center">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Resource Name</label>
                  <input 
                    type="text" required value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none focus:border-cyan-500"
                    placeholder="AWS-Prod-Web"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Department</label>
                  <select 
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations">Operations</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Provider</label>
                  <select 
                    value={formData.provider}
                    onChange={(e) => setFormData({...formData, provider: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  >
                    <option value="AWS">AWS</option>
                    <option value="Azure">Azure</option>
                    <option value="GCP">GCP</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Type</label>
                  <select 
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  >
                    <option value="VM">Virtual Machine</option>
                    <option value="Container">Container</option>
                    <option value="Storage">Storage</option>
                    <option value="Network">Network</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Region</label>
                  <input 
                    type="text" required value={formData.region}
                    onChange={(e) => setFormData({...formData, region: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Instance Size</label>
                  <input 
                    type="text" required value={formData.instanceType}
                    onChange={(e) => setFormData({...formData, instanceType: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Cost Per Hour ($)</label>
                  <input 
                    type="number" step="0.0001" required value={formData.costPerHour}
                    onChange={(e) => setFormData({...formData, costPerHour: parseFloat(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="border-t border-neutral-800 pt-4 grid grid-cols-4 gap-4">
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">CPU (vCPUs)</label>
                  <input 
                    type="number" value={formData.cpu}
                    onChange={(e) => setFormData({...formData, cpu: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">RAM (GB)</label>
                  <input 
                    type="number" value={formData.ram}
                    onChange={(e) => setFormData({...formData, ram: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">Disk (GB)</label>
                  <input 
                    type="number" value={formData.storage}
                    onChange={(e) => setFormData({...formData, storage: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">Bandwidth (M)</label>
                  <input 
                    type="number" value={formData.bandwidth}
                    onChange={(e) => setFormData({...formData, bandwidth: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <button 
                  type="button" onClick={() => setAddModalOpen(false)}
                  className="rounded-lg border border-neutral-300 dark:border-neutral-800 px-4 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" disabled={actionLoading}
                  className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  Save Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Edit Resource Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-4">Edit Resource Specs</h3>
            
            {formError && (
              <div className="mb-4 rounded-lg bg-red-950/40 border border-red-800 p-3 text-xs text-red-200 text-center">
                {formError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-neutral-500 font-semibold block mb-2">Resource Name</label>
                <input 
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Instance Size</label>
                  <input 
                    type="text" required value={formData.instanceType}
                    onChange={(e) => setFormData({...formData, instanceType: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Cost Per Hour ($)</label>
                  <input 
                    type="number" step="0.0001" required value={formData.costPerHour}
                    onChange={(e) => setFormData({...formData, costPerHour: parseFloat(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-500 font-semibold block mb-2">Department</label>
                  <select 
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations">Operations</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-neutral-850 pt-4 grid grid-cols-4 gap-4">
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">CPU (vCPUs)</label>
                  <input 
                    type="number" value={formData.cpu}
                    onChange={(e) => setFormData({...formData, cpu: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">RAM (GB)</label>
                  <input 
                    type="number" value={formData.ram}
                    onChange={(e) => setFormData({...formData, ram: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">Disk (GB)</label>
                  <input 
                    type="number" value={formData.storage}
                    onChange={(e) => setFormData({...formData, storage: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 block mb-1">Bandwidth</label>
                  <input 
                    type="number" value={formData.bandwidth}
                    onChange={(e) => setFormData({...formData, bandwidth: parseInt(e.target.value)})}
                    className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-transparent py-2 px-3 text-neutral-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <button 
                  type="button" onClick={() => setEditModalOpen(false)}
                  className="rounded-lg border border-neutral-300 dark:border-neutral-800 px-4 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" disabled={actionLoading}
                  className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  Update Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl text-center">
            <h3 className="text-lg font-bold text-neutral-950 dark:text-white mb-2">Terminate Cloud Resource</h3>
            <p className="text-xs text-neutral-500 mb-6">
              Are you sure you want to permanently delete <strong className="text-neutral-900 dark:text-neutral-200">"{selectedResource?.name}"</strong>? This will purge all associated telemetry histories and active alert triggers. This action cannot be undone.
            </p>

            <div className="flex justify-center gap-3">
              <button 
                onClick={() => setDeleteModalOpen(false)}
                className="rounded-lg border border-neutral-350 dark:border-neutral-800 px-4 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                Keep Active
              </button>
              <button 
                onClick={handleDeleteSubmit} disabled={actionLoading}
                className="rounded-lg bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                Terminate
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
