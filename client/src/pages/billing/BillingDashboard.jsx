import { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
  HiCreditCard, HiCheckCircle, HiExclamationCircle, 
  HiDocumentDownload, HiOutlineTrendingUp
} from 'react-icons/hi';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function BillingDashboard() {
  const [billing, setBilling] = useState({
    currentTotal: 0,
    estimatedSavings: 0,
    departmentCosts: {},
    providerCosts: {},
    monthlyTrend: []
  });
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBillingData = async () => {
      try {
        const billRes = await API.get('/billing/summary');
        if (billRes.data.success) {
          setBilling(billRes.data.billing);
        }

        const invRes = await API.get('/billing/invoices');
        if (invRes.data.success) {
          setInvoices(invRes.data.invoices);
        }
      } catch (err) {
        console.error('Error fetching billing data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBillingData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl"></div>
          <div className="h-32 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl"></div>
          <div className="h-32 bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl"></div>
        </div>
      </div>
    );
  }

  // Format provider costs for charts
  const providerData = Object.keys(billing.providerCosts || {}).map(p => ({
    name: p,
    value: billing.providerCosts[p]
  }));

  const COLORS = ['#f97316', '#3b82f6', '#ef4444']; // AWS orange, Azure blue, GCP red

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black">Billing & Invoices</h1>
        <p className="text-sm text-neutral-500">Track cloud invoices and verify operational department spending ratios</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl space-y-1">
          <span className="text-xs text-neutral-500 block">Total Spend (Current Cycle)</span>
          <span className="text-3xl font-black">${billing.currentTotal.toLocaleString([], { minimumFractionDigits: 2 })}</span>
        </div>

        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl space-y-1">
          <span className="text-xs text-neutral-500 block">Realized Savings (Historical)</span>
          <span className="text-3xl font-black text-green-500">${billing.estimatedSavings.toLocaleString([], { minimumFractionDigits: 2 })}</span>
        </div>

        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl space-y-1">
          <span className="text-xs text-neutral-500 block">Unpaid Invoices</span>
          <span className="text-3xl font-black text-yellow-500">
            ${invoices.filter(i => i.status === 'Unpaid').reduce((sum, i) => sum + i.amount, 0).toLocaleString([], { minimumFractionDigits: 2 })}
          </span>
        </div>

      </div>

      {/* Provider Cost chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl">
          <h3 className="font-bold text-sm mb-4">Expenditure by Cloud Provider</h3>
          <div className="h-64">
            {providerData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-neutral-500">No active provider allocations</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={providerData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis dataKey="name" stroke="#888" fontSize={10} />
                  <YAxis stroke="#888" fontSize={10} />
                  <Tooltip contentStyle={{ background: '#171717', border: '#333' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                    {providerData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Invoice status / statements list */}
        <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-100/30 dark:bg-neutral-900/20 p-6 rounded-xl flex flex-col">
          <h3 className="font-bold text-sm mb-4">Due Invoice Statements</h3>
          <div className="flex-1 overflow-y-auto max-h-64 space-y-3">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex justify-between items-center text-xs border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-950/20 p-3 rounded-lg">
                <div className="space-y-1">
                  <span className="font-bold text-neutral-900 dark:text-neutral-200">{inv.id} ({inv.billingCycle})</span>
                  <p className="text-[10px] text-neutral-500">Dept: {inv.department} • Due: {inv.dueDate}</p>
                </div>
                <div className="flex items-center gap-3">
                  <strong className="text-sm font-black">${inv.amount.toFixed(2)}</strong>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold border
                    ${inv.status === 'Paid' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'}`}>
                    {inv.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
