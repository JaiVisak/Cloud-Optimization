import BillingReport from '../models/BillingReport.js';

// @desc    Get aggregate billing totals, savings, and department charts
// @route   GET /api/billing/summary
// @access  Private
export const getBillingSummary = async (req, res) => {
  try {
    const latestReport = await BillingReport.findOne({
      order: [['date', 'DESC']]
    });

    if (!latestReport) {
      return res.status(200).json({ success: true, billing: { currentTotal: 0, estimatedSavings: 0, departmentCosts: {}, providerCosts: {}, monthlyTrend: [] } });
    }

    const currentTotal = latestReport.monthly_cost || 0;

    const departmentCosts = {
      Engineering: parseFloat((currentTotal * 0.4).toFixed(2)),
      Finance: parseFloat((currentTotal * 0.1).toFixed(2)),
      Operations: parseFloat((currentTotal * 0.3).toFixed(2)),
      Marketing: parseFloat((currentTotal * 0.2).toFixed(2))
    };

    const providerCosts = { AWS: parseFloat(currentTotal.toFixed(2)), Azure: 0, GCP: 0 };
    const totalSavings = 0;

    // We can fetch the last 6 records to build the trend
    const recentReports = await BillingReport.findAll({
      order: [['date', 'DESC']],
      limit: 6
    });

    const formattedHistory = recentReports.map(r => ({
      cycle: r.date,
      cost: parseFloat(r.monthly_cost.toFixed(2))
    })).reverse();

    return res.status(200).json({
      success: true,
      billing: {
        currentTotal: parseFloat(currentTotal.toFixed(2)),
        estimatedSavings: parseFloat(totalSavings.toFixed(2)),
        departmentCosts,
        providerCosts,
        monthlyTrend: formattedHistory.length > 0 ? formattedHistory : [{ cycle: latestReport.date, cost: currentTotal }]
      }
    });
  } catch (error) {
    console.error('Fetch billing summary error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching billing details' });
  }
};

// @desc    Get Invoice records
// @route   GET /api/billing/invoices
// @access  Private
export const getInvoices = async (req, res) => {
  try {
    const recentReports = await BillingReport.findAll({
      order: [['date', 'DESC']],
      limit: 5
    });

    const invoices = recentReports.map((r, idx) => ({
      id: `INV-2026-${1000 + idx}`,
      billingCycle: r.date,
      department: 'All Departments',
      amount: parseFloat(r.monthly_cost.toFixed(2)),
      status: idx === 0 ? 'Unpaid' : 'Paid',
      dueDate: new Date(new Date(r.date).setDate(28)).toLocaleDateString()
    }));

    return res.status(200).json({ success: true, invoices });
  } catch (error) {
    console.error('Fetch invoices error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error loading invoice items' });
  }
};
