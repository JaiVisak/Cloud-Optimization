import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useTheme } from '../../context/ThemeContext';
import API from '../../services/api';
import { 
  HiArrowLeft, HiServer, HiLightningBolt, HiDatabase, 
  HiGlobeAlt, HiCreditCard, HiCheckCircle, HiExclamationCircle
} from 'react-icons/hi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ResourceDetails() {
  const { id } = useParams();
  const { theme } = useTheme();
  const [resource, setResource] = useState(null);
  const [metrics, setMetrics] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await API.get(`/resources/${id}`);
        if (res.data.success) {
          setResource(res.data.resource);
          setMetrics(res.data.metrics);
          setAlerts(res.data.alerts);
          setRecommendations(res.data.recommendations);
        }
      } catch (err) {
        console.error('Error fetching details:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  // Establish real-time socket updates for this specific resource
  useEffect(() => {
    if (!resource) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl);

    socket.on(`telemetry:${id}`, (newMetric) => {
      setMetrics((prev) => {
        const updated = [...prev, newMetric];
        if (updated.length > 30) {
          updated.shift(); // maintain 30 items max
        }
        return updated;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [resource, id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-48 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl md:col-span-2"></div>
          <div className="h-48 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center py-20">
        <h3 className="text-lg font-bold">Resource not found</h3>
        <Link to="/resources" className="text-cyan-500 hover:underline mt-2 inline-block">Back to resource inventory</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Back button & title */}
      <div className="flex items-center gap-4">
        <Link to="/resources" className="rounded-lg border border-neutral-350 dark:border-neutral-800 p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors">
          <HiArrowLeft />
        </Link>
        <div>
          <h1 className="text-2xl font-black">{resource.name}</h1>
          <p className="text-xs text-neutral-500 font-mono">ID: {resource._id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Specs Overview */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl lg:col-span-2 space-y-6">
          <h3 className="font-bold text-sm">Specification Properties</h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            
            <div className="flex items-center gap-3">
              <HiLightningBolt className="text-2xl text-cyan-500 shrink-0" />
              <div>
                <span className="text-[10px] text-neutral-500 block">CPU Capacity</span>
                <span className="text-sm font-bold">{resource.specifications?.cpu || 'N/A'} vCPUs</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <HiDatabase className="text-2xl text-teal-500 shrink-0" />
              <div>
                <span className="text-[10px] text-neutral-500 block">Memory (RAM)</span>
                <span className="text-sm font-bold">{resource.specifications?.ram || 'N/A'} GB</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <HiGlobeAlt className="text-2xl text-indigo-500 shrink-0" />
              <div>
                <span className="text-[10px] text-neutral-500 block">Location (Region)</span>
                <span className="text-sm font-bold font-mono">{resource.region}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <HiCreditCard className="text-2xl text-orange-500 shrink-0" />
              <div>
                <span className="text-[10px] text-neutral-500 block">Hourly Rate</span>
                <span className="text-sm font-bold">${resource.costPerHour}/hr</span>
              </div>
            </div>

          </div>

          <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-neutral-500 block">Provider</span>
              <strong className="text-neutral-900 dark:text-neutral-200 block mt-1">{resource.provider}</strong>
            </div>
            <div>
              <span className="text-neutral-500 block">Department Allocation</span>
              <strong className="text-neutral-900 dark:text-neutral-200 block mt-1">{resource.department}</strong>
            </div>
          </div>
        </div>

        {/* Health status metrics block */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm mb-4">Resource Status</h3>
            <div className="flex items-center gap-3 mb-6">
              <span className={`h-3 w-3 rounded-full ${resource.status === 'Running' ? 'bg-green-400 animate-ping' : 'bg-neutral-500'}`}></span>
              <span className="font-black text-lg">{resource.status}</span>
            </div>
          </div>

          {alerts.length > 0 ? (
            <div className="border border-red-950/20 bg-red-950/10 p-4 rounded-xl text-xs space-y-2">
              <div className="flex items-center gap-2 text-red-400 font-bold">
                <HiExclamationCircle className="text-lg" />
                <span>Active Resource Threshold Alert</span>
              </div>
              <p className="text-neutral-400">Telemetry is registering values exceeding alert configurations.</p>
            </div>
          ) : (
            <div className="border border-green-950/20 bg-green-950/10 p-4 rounded-xl text-xs space-y-2">
              <div className="flex items-center gap-2 text-green-400 font-bold">
                <HiCheckCircle className="text-lg" />
                <span>All Systems Nominal</span>
              </div>
              <p className="text-neutral-400">Resource usage metrics are within normal parameters.</p>
            </div>
          )}
        </div>

      </div>

      {/* Telemetry charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* CPU Line chart */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl">
          <h3 className="font-bold text-sm mb-4">Live CPU Utilization (%)</h3>
          <div className="h-64">
            {metrics.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-neutral-500">Awaiting telemetry...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis 
                    dataKey="timestamp" 
                    stroke="#888" 
                    fontSize={9}
                    tickFormatter={(tick) => new Date(tick).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  />
                  <YAxis stroke="#888" fontSize={9} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ background: '#171717', border: '#333' }}
                    labelFormatter={(label) => new Date(label).toLocaleString()}
                  />
                  <Line type="monotone" dataKey="cpuUsage" name="CPU Usage %" stroke="#06b6d4" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* RAM Line chart */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl">
          <h3 className="font-bold text-sm mb-4">Live Memory Utilization (%)</h3>
          <div className="h-64">
            {metrics.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-neutral-500">Awaiting telemetry...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis 
                    dataKey="timestamp" 
                    stroke="#888" 
                    fontSize={9}
                    tickFormatter={(tick) => new Date(tick).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  />
                  <YAxis stroke="#888" fontSize={9} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ background: '#171717', border: '#333' }}
                    labelFormatter={(label) => new Date(label).toLocaleString()}
                  />
                  <Line type="monotone" dataKey="ramUsage" name="RAM Usage %" stroke="#10b981" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
