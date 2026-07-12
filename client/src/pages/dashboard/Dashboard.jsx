import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { 
  HiServer, HiPlay, HiStop, HiLightningBolt, HiCurrencyDollar, 
  HiShieldExclamation, HiTrendingUp, HiSparkles, HiArrowNarrowRight
} from 'react-icons/hi';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';

export default function Dashboard() {
  const { notifications } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [aggregates, setAggregates] = useState({
    avgCpu: 0,
    avgRam: 0,
    avgStorage: 0,
    totalCostPerHour: 0
  });
  const [billing, setBilling] = useState({
    currentTotal: 0,
    estimatedSavings: 0,
    departmentCosts: {},
    providerCosts: {},
    monthlyTrend: []
  });
  const [resources, setResources] = useState({ total: 0, running: 0, stopped: 0 });
  const [recommendations, setRecommendations] = useState([]);
  const [activities, setActivities] = useState([]);

  // Fetch all dashboard data
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [aggRes, billRes, resRes, recRes, actRes] = await Promise.allSettled([
        API.get('/metrics/aggregate'),
        API.get('/billing/summary'),
        API.get('/resources?limit=100'),
        API.get('/ai/recommendations'),
        API.get('/users/activity-logs')
      ]);

      if (aggRes.status === 'fulfilled' && aggRes.value.data.success) {
        setAggregates(aggRes.value.data.aggregates);
      }
      
      if (billRes.status === 'fulfilled' && billRes.value.data.success) {
        setBilling(billRes.value.data.billing);
      }
      
      if (resRes.status === 'fulfilled' && resRes.value.data.success) {
        const list = resRes.value.data.resources;
        setResources({
          total: list.length,
          running: list.filter(r => r.status === 'Running' || r.state === 'running').length,
          stopped: list.filter(r => r.status === 'Stopped' || r.state === 'stopped').length
        });
      }
      
      if (recRes.status === 'fulfilled' && recRes.value.data.success) {
        setRecommendations(recRes.value.data.recommendations.filter(r => r.status === 'Pending'));
      }
      
      if (actRes.status === 'fulfilled' && actRes.value.data.success) {
        setActivities(actRes.value.data.logs.slice(0, 5));
      }
    } catch (err) {
      console.error('Error fetching dashboard info:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl"></div>
          <div className="h-96 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl"></div>
        </div>
      </div>
    );
  }

  // Format department costs for bar chart
  const barChartData = Object.keys(billing.departmentCosts || {}).map(dept => ({
    name: dept,
    value: billing.departmentCosts[dept]
  }));

  const COLORS = ['#06b6d4', '#10b981', '#6366f1', '#f59e0b'];

  return (
    <div className="space-y-8">
      
      {/* Welcome banner */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">Optimization Console</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Real-time status overview of cloud subscriptions</p>
        </div>
        <button 
          onClick={loadDashboardData}
          className="rounded-lg border border-neutral-300 dark:border-neutral-700 px-4 py-2 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          Refresh Console
        </button>
      </div>

      {/* Summary widgets cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total resources */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/40 p-6 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-neutral-500 font-semibold block">Total Resources</span>
            <span className="text-2xl font-black">{resources.total}</span>
            <div className="flex gap-3 text-[10px] font-semibold text-neutral-400 mt-2">
              <span className="flex items-center gap-1"><HiPlay className="text-green-500" /> {resources.running} Active</span>
              <span className="flex items-center gap-1"><HiStop className="text-red-400" /> {resources.stopped} Idle</span>
            </div>
          </div>
          <HiServer className="text-4xl text-cyan-500 bg-cyan-500/10 p-2 rounded-xl" />
        </div>

        {/* Telemetry Core Load */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/40 p-6 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-neutral-500 font-semibold block">Telemetry Aggregates</span>
            <span className="text-2xl font-black">{aggregates.avgCpu}% <span className="text-xs text-neutral-400 font-normal">CPU</span></span>
            <div className="text-[10px] text-neutral-400 font-semibold mt-2">
              RAM avg: <strong className="text-neutral-200">{aggregates.avgRam}%</strong> | Disk avg: <strong className="text-neutral-200">{aggregates.avgStorage}%</strong>
            </div>
          </div>
          <HiLightningBolt className="text-4xl text-teal-500 bg-teal-500/10 p-2 rounded-xl" />
        </div>

        {/* Current Monthly Cost */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/40 p-6 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-neutral-500 font-semibold block">Monthly Billing Run</span>
            <span className="text-2xl font-black">${billing.currentTotal.toLocaleString([], { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <div className="text-[10px] text-neutral-400 font-semibold mt-2 flex items-center gap-1">
              <HiTrendingUp className="text-green-400" /> Cost rate: ${aggregates.totalCostPerHour}/hr
            </div>
          </div>
          <HiCurrencyDollar className="text-4xl text-indigo-500 bg-indigo-500/10 p-2 rounded-xl" />
        </div>

        {/* Optimization Actions */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/40 p-6 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-neutral-500 font-semibold block">Estimated Savings</span>
            <span className="text-2xl font-black text-green-500">${billing.estimatedSavings.toLocaleString([], { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <div className="text-[10px] text-neutral-400 font-semibold mt-2 flex items-center gap-1">
              <HiSparkles className="text-yellow-500" /> {recommendations.length} Pending Actions
            </div>
          </div>
          <HiSparkles className="text-4xl text-yellow-500 bg-yellow-500/10 p-2 rounded-xl" />
        </div>

      </div>

      {/* Analytics Charts grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Monthly Cost Trend Chart */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl lg:col-span-2">
          <h3 className="font-bold text-sm mb-4">Monthly Expenditure Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={billing.monthlyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                <XAxis dataKey="cycle" stroke="#888" fontSize={10} />
                <YAxis stroke="#888" fontSize={10} />
                <Tooltip contentStyle={{ background: '#171717', border: '#333' }} />
                <Area type="monotone" dataKey="cost" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorCost)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department spend share */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl">
          <h3 className="font-bold text-sm mb-4">Department Cost Breakdown</h3>
          <div className="h-72">
            {barChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-neutral-500">No billing history</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis dataKey="name" stroke="#888" fontSize={10} />
                  <YAxis stroke="#888" fontSize={10} />
                  <Tooltip contentStyle={{ background: '#171717', border: '#333' }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* Logs and activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent critical alerts list */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm">Active Console Alerts</h3>
            <Link to="/notifications" className="text-xs font-semibold text-cyan-500 flex items-center gap-1 hover:text-cyan-400">
              Show all alerts <HiArrowNarrowRight />
            </Link>
          </div>
          <div className="space-y-3">
            {notifications.filter(n => n.type === 'Alert').slice(0, 4).length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-500">No active system alerts detected.</div>
            ) : (
              notifications.filter(n => n.type === 'Alert').slice(0, 4).map((alert) => (
                <div key={alert._id} className="flex gap-3 border border-red-950/20 bg-red-950/10 p-3 rounded-lg text-xs items-start">
                  <HiShieldExclamation className="text-red-500 text-lg shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-red-200">{alert.title}</h5>
                    <p className="text-neutral-500 dark:text-neutral-400 mt-1">{alert.message}</p>
                    <span className="text-[9px] text-neutral-400 block mt-1.5">
                      {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audit actions list */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl">
          <h3 className="font-bold text-sm mb-4">Recent Audit Actions</h3>
          <div className="space-y-4">
            {activities.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-500">No activities logged yet.</div>
            ) : (
              activities.map((log) => (
                <div key={log._id} className="flex items-start justify-between text-xs pb-3 border-b border-neutral-200 dark:border-neutral-800 last:border-0 last:pb-0">
                  <div className="space-y-1">
                    <span className="font-bold text-neutral-900 dark:text-neutral-200">{log.action}</span>
                    <p className="text-neutral-500 dark:text-neutral-400">{log.details}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-neutral-400 block">{log.userName}</span>
                    <span className="text-[9px] text-neutral-500 block mt-1">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
