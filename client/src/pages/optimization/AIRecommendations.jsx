import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { 
  HiLightningBolt, HiSparkles, HiTrendingDown, HiCheck, 
  HiX, HiLightBulb, HiRefresh
} from 'react-icons/hi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AIRecommendations() {
  const { user } = useAuth();
  const { addToast } = useNotifications();
  const [recs, setRecs] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch recommendations
      const recRes = await API.get('/ai/recommendations');
      if (recRes.data.success) {
        setRecs(recRes.data.recommendations);
      }

      // 2. Fetch billing summary first to get history, then forecast
      const billRes = await API.get('/billing/summary');
      if (billRes.data.success) {
        const history = billRes.data.billing.monthlyTrend.map(t => t.cost);
        
        // Fetch forecast from server (which hits python FastAPI or fallback)
        const foreRes = await API.post('/ai/forecast', { history, days: 6 });
        if (foreRes.data.success) {
          const predictions = foreRes.data.predictions;
          // Combine history and predictions
          const combined = [
            ...billRes.data.billing.monthlyTrend.map(t => ({ name: t.cycle, cost: t.cost, type: 'Historical' })),
            ...predictions.map((p, idx) => ({ name: `2026-0${8 + idx}`, cost: p, type: 'Forecasted' }))
          ];
          setForecast(combined);
        }
      }
    } catch (err) {
      console.error('Error fetching recommendations data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRunOptimization = async () => {
    setOptimizing(true);
    try {
      const res = await API.post('/ai/optimize');
      if (res.data.success) {
        addToast('AI Analysis Complete', res.data.message, 'Success');
        loadData();
      }
    } catch (err) {
      addToast('Analysis Failed', 'Could not run resource audit.', 'Alert');
    } finally {
      setOptimizing(false);
    }
  };

  const handleDecision = async (id, status) => {
    setActionLoadingId(id);
    try {
      const res = await API.put(`/ai/recommendations/${id}`, { status });
      if (res.data.success) {
        addToast(
          `Recommendation ${status}`, 
          `Resource adjustment was successfully logged as ${status.toLowerCase()}.`, 
          'Success'
        );
        loadData();
      }
    } catch (err) {
      addToast('Action Failed', 'Failed to submit recommendation decision.', 'Alert');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Filter pending items
  const pendingRecs = recs.filter(r => r.status === 'Pending');
  const resolvedRecs = recs.filter(r => r.status !== 'Pending');

  // Compute optimization stats
  const totalSavingsPossible = pendingRecs.reduce((sum, r) => sum + r.estimatedSavings, 0);
  const score = Math.max(40, 100 - (pendingRecs.length * 8));

  const hasWriteAccess = user && (user.role === 'Admin' || user.role === 'Cloud Engineer');

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <HiLightningBolt className="text-cyan-500" />
            <span>AI Optimization Advisor</span>
          </h1>
          <p className="text-sm text-neutral-500">Intelligent right-sizing recommendations based on usage telemetry</p>
        </div>
        {hasWriteAccess && (
          <button 
            onClick={handleRunOptimization}
            disabled={optimizing}
            className="flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-md transition-all self-start disabled:opacity-50"
          >
            {optimizing ? (
              <>
                <HiRefresh className="animate-spin" /> Analyzing Resources...
              </>
            ) : (
              <>
                <HiSparkles /> Scan Infrastructure
              </>
            )}
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-64 bg-neutral-200 dark:bg-neutral-900 animate-pulse rounded-2xl"></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Sizing Recommendations list */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <HiLightBulb className="text-yellow-500 text-lg" />
              <span>Pending Adjustments ({pendingRecs.length})</span>
            </h3>

            {pendingRecs.length === 0 ? (
              <div className="text-center py-20 border border-neutral-200 dark:border-neutral-800 rounded-2xl bg-neutral-100/10 dark:bg-neutral-900/10">
                <p className="text-xs text-neutral-500">Your cloud infrastructure is currently optimized. No pending recommendations.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingRecs.map((rec) => (
                  <div key={rec._id} className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-5 rounded-xl space-y-4 shadow-md">
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-neutral-900 dark:text-neutral-200">{rec.resourceId?.name || 'Cloud Resource'}</h4>
                        <span className="text-[10px] text-neutral-500 capitalize">{rec.resourceId?.provider} • {rec.resourceId?.type}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border
                        ${rec.impact === 'High' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                          rec.impact === 'Medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                          'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'}`}>
                        {rec.impact} Impact
                      </span>
                    </div>

                    <p className="text-xs text-neutral-500 leading-5">{rec.details}</p>

                    <div className="border-t border-b border-neutral-200 dark:border-neutral-850 py-3 grid grid-cols-2 gap-4 text-xs font-semibold">
                      <div>
                        <span className="text-[10px] text-neutral-500 font-normal block mb-0.5">Current Specification</span>
                        <span className="font-mono text-neutral-400">{rec.currentSpec}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-500 font-normal block mb-0.5">Recommended Sizing</span>
                        <span className="font-mono text-cyan-400">{rec.recommendedSpec}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <div className="text-xs">
                        <span className="text-neutral-500">Estimated Savings:</span>
                        <strong className="text-green-500 ml-1.5">${rec.estimatedSavings}/month</strong>
                      </div>
                      
                      {hasWriteAccess && (
                        <div className="flex gap-2">
                          <button 
                            disabled={actionLoadingId !== null}
                            onClick={() => handleDecision(rec._id, 'Rejected')}
                            className="flex items-center gap-1 border border-neutral-350 dark:border-neutral-800 px-3 py-1.5 rounded-lg text-[10px] font-bold text-red-400 hover:bg-red-500/10 transition-all"
                          >
                            <HiX /> Dismiss
                          </button>
                          <button 
                            disabled={actionLoadingId !== null}
                            onClick={() => handleDecision(rec._id, 'Accepted')}
                            className="flex items-center gap-1 bg-cyan-600 hover:bg-cyan-500 px-3 py-1.5 rounded-lg text-[10px] font-bold text-white transition-all shadow-md"
                          >
                            <HiCheck /> Apply Specs
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right sidebar scorecard and predictions */}
          <div className="space-y-6">
            
            {/* Scorecard */}
            <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl text-center space-y-4">
              <h3 className="font-bold text-sm text-left">Optimization Score</h3>
              <div className="relative inline-flex items-center justify-center">
                <svg className="w-32 h-32">
                  <circle className="text-neutral-800" strokeWidth="6" stroke="currentColor" fill="transparent" r="50" cx="64" cy="64" />
                  <circle 
                    className="text-cyan-500" strokeWidth="6" 
                    strokeDasharray={2 * Math.PI * 50}
                    strokeDashoffset={(2 * Math.PI * 50) * (1 - score / 100)}
                    strokeLinecap="round" stroke="currentColor" fill="transparent" r="50" cx="64" cy="64" 
                  />
                </svg>
                <span className="absolute text-2xl font-black">{score}<span className="text-xs text-neutral-500 font-semibold">/100</span></span>
              </div>
              <p className="text-xs text-neutral-500">
                Applying pending actions will reduce total costs and recover resource efficiency.
              </p>
            </div>

            {/* AI Cost Forecast chart */}
            <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl space-y-4">
              <div>
                <h3 className="font-bold text-sm">30-Day Cost Forecast</h3>
                <span className="text-[10px] text-neutral-500">Linear regression prediction curve (FastAPI Model)</span>
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecast} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                    <XAxis dataKey="name" stroke="#888" fontSize={9} />
                    <YAxis stroke="#888" fontSize={9} />
                    <Tooltip contentStyle={{ background: '#171717', border: '#333' }} />
                    <Area 
                      type="monotone" 
                      dataKey="cost" 
                      stroke="#6366f1" 
                      strokeWidth={1.5} 
                      fillOpacity={0.1}
                      fill="#6366f1"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
