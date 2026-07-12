import { useState } from 'react';
import API from '../../services/api';
import { 
  HiDocumentReport, HiDownload, HiRefresh, HiDocumentText
} from 'react-icons/hi';

export default function ReportsCenter() {
  const [type, setType] = useState('cost'); // 'cost', 'optimization', 'alert', 'performance'
  const [timeframe, setTimeframe] = useState('Monthly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setReport(null);
    try {
      const res = await API.post('/reports/generate', { type, timeframe });
      if (res.data.success) {
        setReport(res.data.report);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setDownloading(true);
    try {
      // Trigger file download directly from server export endpoint
      const response = await API.get(`/reports/export?type=${type}`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_${type}_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error exporting report file:', err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <HiDocumentReport className="text-cyan-500" />
          <span>Reports Generator Center</span>
        </h1>
        <p className="text-sm text-neutral-500">Query resource performance metrics and export custom logs sheets</p>
      </div>

      {/* Selector Config Board */}
      <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-5 rounded-xl">
        <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          
          <div>
            <label className="text-xs text-neutral-500 font-semibold block mb-2">Report Category</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 py-2.5 px-3 text-neutral-300 focus:outline-none"
            >
              <option value="cost">Cloud Expenditures Report</option>
              <option value="optimization">AI Optimization Report</option>
              <option value="alert">Active System Alerts Logs</option>
              <option value="performance">Instance Performance Telemetry</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-neutral-500 font-semibold block mb-2">Report Timeframe</label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="w-full text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 py-2.5 px-3 text-neutral-300 focus:outline-none"
            >
              <option value="Daily">Daily Schedule</option>
              <option value="Weekly">Weekly Schedule</option>
              <option value="Monthly">Monthly Cycle</option>
              <option value="Yearly">Yearly Rollup</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 py-2.5 text-xs font-semibold text-white transition-all shadow-md disabled:opacity-50 h-10"
          >
            {loading ? <HiRefresh className="animate-spin" /> : 'Compile Report'}
          </button>

        </form>
      </div>

      {/* Compiled Report Display */}
      {loading && (
        <div className="h-64 bg-neutral-200 dark:bg-neutral-900 animate-pulse rounded-xl"></div>
      )}

      {report && (
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl space-y-6">
          
          <div className="flex justify-between items-center pb-4 border-b border-neutral-200 dark:border-neutral-850">
            <div>
              <h3 className="font-bold text-sm uppercase text-neutral-900 dark:text-neutral-200">
                {report.type} Report Summary ({report.timeframe})
              </h3>
              <span className="text-[10px] text-neutral-500">Compiled: {new Date(report.generatedAt).toLocaleString()}</span>
            </div>

            <button
              onClick={handleExport}
              disabled={downloading}
              className="flex items-center gap-2 border border-neutral-300 dark:border-neutral-850 rounded-lg px-4 py-2 text-xs font-bold text-neutral-500 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-all disabled:opacity-50"
            >
              <HiDownload /> {downloading ? 'Downloading...' : 'Export CSV'}
            </button>
          </div>

          {/* Aggregates Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.keys(report.summary).map((key) => (
              <div key={key} className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-950/20 p-4 rounded-xl text-center">
                <span className="text-[10px] text-neutral-500 capitalize block mb-1">
                  {key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
                </span>
                <strong className="text-lg font-black text-neutral-800 dark:text-neutral-200">
                  {typeof report.summary[key] === 'number' && key.toLowerCase().includes('spend') ? '$' : ''}
                  {report.summary[key]}
                </strong>
              </div>
            ))}
          </div>

          {/* Details Table */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs">Analytical Records</h4>
            <div className="overflow-x-auto border border-neutral-200 dark:border-neutral-800 rounded-lg">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-950/40 text-neutral-500 font-bold">
                    {report.details.length > 0 && Object.keys(report.details[0]).map((key) => (
                      <th key={key} className="px-4 py-2.5 capitalize">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-850 text-neutral-400">
                  {report.details.map((row, idx) => (
                    <tr key={idx} className="hover:bg-neutral-100/10 dark:hover:bg-neutral-900/10 transition-colors">
                      {Object.values(row).map((val, cIdx) => (
                        <td key={cIdx} className="px-4 py-2.5">
                          {typeof val === 'object' && val !== null ? new Date(val).toLocaleDateString() : val.toString()}
                        </td>
                      ))}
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
