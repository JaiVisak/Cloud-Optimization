import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import API from '../../services/api';
import { 
  HiTrendingUp, HiWifi, HiFire, HiHeart, HiClock
} from 'react-icons/hi';

export default function Monitoring() {
  const [resources, setResources] = useState([]);
  const [selectedResId, setSelectedResId] = useState('');
  const [liveMetric, setLiveMetric] = useState(null);
  const [metricsList, setMetricsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load resource options
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const res = await API.get('/resources?limit=100');
        if (res.data.success) {
          const list = res.data.resources.filter(r => r.status === 'Running');
          setResources(list);
          if (list.length > 0) {
            setSelectedResId(list[0]._id);
          }
        }
      } catch (err) {
        console.error('Error fetching resources:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  // Fetch baseline historical metrics once resource changes
  useEffect(() => {
    if (!selectedResId) return;

    const fetchHistory = async () => {
      try {
        const res = await API.get(`/metrics/${selectedResId}?limit=10`);
        if (res.data.success && res.data.metrics.length > 0) {
          setMetricsList(res.data.metrics);
          setLiveMetric(res.data.metrics[res.data.metrics.length - 1]);
        } else {
          setMetricsList([]);
          setLiveMetric(null);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchHistory();
  }, [selectedResId]);

  // Connect WebSockets for live monitoring updates
  useEffect(() => {
    if (!selectedResId) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl);

    socket.on(`telemetry:${selectedResId}`, (newMetric) => {
      setLiveMetric(newMetric);
      setMetricsList((prev) => {
        const list = [...prev, newMetric];
        if (list.length > 15) list.shift();
        return list;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [selectedResId]);

  const activeRes = resources.find(r => r._id === selectedResId);

  return (
    <div className="space-y-6">
      
      {/* Header & selector */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <HiTrendingUp className="text-cyan-500" />
            <span>Real-time Telemetry Monitor</span>
          </h1>
          <p className="text-sm text-neutral-500">WebSocket stream updates telemetry signals every 5 seconds</p>
        </div>

        {!loading && resources.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-500 font-semibold">Active Resource:</span>
            <select
              value={selectedResId}
              onChange={(e) => setSelectedResId(e.target.value)}
              className="text-xs rounded-lg border border-neutral-355 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900 px-3 py-2 text-neutral-300 focus:outline-none"
            >
              {resources.map(r => (
                <option key={r._id} value={r._id}>{r.name} ({r.provider})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-64 bg-neutral-200 dark:bg-neutral-900 animate-pulse rounded-2xl"></div>
      ) : resources.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-neutral-800 rounded-2xl text-xs text-neutral-500">
          No running resources detected. Ensure resources are started.
        </div>
      ) : !liveMetric ? (
        <div className="text-center py-20 text-xs text-neutral-500">
          Awaiting telemetry signals for this instance...
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Status grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* CPU utilization */}
            <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-5 rounded-xl">
              <span className="text-xs text-neutral-500 block mb-1">CPU Load</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black">{liveMetric.cpuUsage}%</span>
                <span className={`text-[10px] font-semibold ${liveMetric.cpuUsage > 80 ? 'text-red-400' : 'text-neutral-400'}`}>
                  {liveMetric.cpuUsage > 80 ? 'Critical' : 'Normal'}
                </span>
              </div>
              <div className="w-full bg-neutral-200 dark:bg-neutral-850 h-2 rounded-full mt-4 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${liveMetric.cpuUsage > 80 ? 'bg-red-500' : 'bg-cyan-500'}`}
                  style={{ width: `${liveMetric.cpuUsage}%` }}
                ></div>
              </div>
            </div>

            {/* RAM utilization */}
            <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-5 rounded-xl">
              <span className="text-xs text-neutral-500 block mb-1">Memory Allocation</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black">{liveMetric.ramUsage}%</span>
                <span className={`text-[10px] font-semibold ${liveMetric.ramUsage > 85 ? 'text-red-400' : 'text-neutral-400'}`}>
                  {liveMetric.ramUsage > 85 ? 'Critical' : 'Normal'}
                </span>
              </div>
              <div className="w-full bg-neutral-200 dark:bg-neutral-850 h-2 rounded-full mt-4 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${liveMetric.ramUsage > 85 ? 'bg-red-500' : 'bg-teal-500'}`}
                  style={{ width: `${liveMetric.ramUsage}%` }}
                ></div>
              </div>
            </div>

            {/* Network load */}
            <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-5 rounded-xl">
              <span className="text-xs text-neutral-500 block mb-1">Network Throughput</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-black text-neutral-800 dark:text-neutral-200">{liveMetric.networkIn} <span className="text-[10px] text-neutral-500 font-normal">MB/s In</span></span>
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-black text-neutral-800 dark:text-neutral-200">{liveMetric.networkOut} <span className="text-[10px] text-neutral-500 font-normal">MB/s Out</span></span>
              </div>
            </div>

            {/* Health parameters */}
            <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-5 rounded-xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 flex items-center gap-1.5"><HiFire /> Temp</span>
                <strong className={liveMetric.temperature > 78 ? 'text-orange-500' : 'text-neutral-300'}>
                  {liveMetric.temperature}°C
                </strong>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 flex items-center gap-1.5"><HiClock /> Latency</span>
                <strong className="text-neutral-300">{liveMetric.latency} ms</strong>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 flex items-center gap-1.5"><HiHeart /> Status</span>
                <span className="px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 font-bold text-[9px]">ONLINE</span>
              </div>
            </div>

          </div>

          {/* Telemetry log list */}
          <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl">
            <h3 className="font-bold text-sm mb-4">Metric Updates Stream Logs</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-black">
                    <th className="py-2.5">Timestamp</th>
                    <th className="py-2.5">CPU Load</th>
                    <th className="py-2.5">RAM Allocation</th>
                    <th className="py-2.5">Disk Usage</th>
                    <th className="py-2.5">Latency</th>
                    <th className="py-2.5">Thermal Temp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-850 font-mono text-neutral-400">
                  {metricsList.slice().reverse().map((m, index) => (
                    <tr key={m._id || index} className="hover:bg-neutral-100/20 dark:hover:bg-neutral-900/20 transition-colors">
                      <td className="py-2.5 text-neutral-500">{new Date(m.timestamp).toLocaleTimeString()}</td>
                      <td className={`py-2.5 font-bold ${m.cpuUsage > 80 ? 'text-red-500' : 'text-neutral-300'}`}>{m.cpuUsage}%</td>
                      <td className={`py-2.5 font-bold ${m.ramUsage > 85 ? 'text-red-500' : 'text-neutral-300'}`}>{m.ramUsage}%</td>
                      <td className="py-2.5">{m.diskUsage}%</td>
                      <td className="py-2.5">{m.latency} ms</td>
                      <td className="py-2.5">{m.temperature}°C</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
