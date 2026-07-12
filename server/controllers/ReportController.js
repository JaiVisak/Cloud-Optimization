import CloudResource from '../models/CloudResource.js';
import Recommendation from '../models/Recommendation.js';
import BillingReport from '../models/BillingReport.js';
import Alert from '../models/Alert.js';

// @desc    Get report analytics based on ranges and type
// @route   POST /api/reports/generate
// @access  Private
export const generateReport = async (req, res) => {
  const { type, timeframe } = req.body; 

  try {
    const data = {
      generatedAt: new Date(),
      type,
      timeframe,
      summary: {},
      details: []
    };

    if (type === 'cost') {
      const resourcesCount = await CloudResource.count({});
      const activeBilling = await BillingReport.findAll({});
      const totalSpend = activeBilling.reduce((sum, b) => sum + b.monthly_cost, 0);

      data.summary = {
        totalResources: resourcesCount,
        totalSpend: parseFloat(totalSpend.toFixed(2)),
        averageMonthlySpend: parseFloat((totalSpend / Math.max(1, activeBilling.length)).toFixed(2))
      };
      
      data.details = activeBilling.slice(-20).map(b => ({
        date: b.date,
        department: 'Engineering',
        cost: b.monthly_cost,
        status: 'Paid'
      }));

    } else if (type === 'optimization') {
      const recs = await Recommendation.findAll({});
      const pending = recs.filter(r => r.priority === 'High' || r.priority === 'Critical').length;
      const accepted = recs.filter(r => r.priority === 'Low');
      const totalSaved = accepted.reduce((sum, r) => sum + r.estimated_savings, 0);

      data.summary = {
        totalRecommendationsGenerated: recs.length,
        pendingActions: pending,
        acceptedActions: accepted.length,
        totalSavingsRealized: parseFloat(totalSaved.toFixed(2))
      };

      data.details = recs.map(r => ({
        category: 'Cost',
        impact: r.priority,
        current: 'N/A',
        recommended: r.recommendation,
        savings: r.estimated_savings,
        status: 'Pending'
      }));

    } else if (type === 'alert') {
      const alerts = await Alert.findAll({});
      const critical = alerts.filter(a => a.severity === 'Critical').length;
      const warning = alerts.filter(a => a.severity === 'Warning').length;

      data.summary = {
        totalAlertsTriggered: alerts.length,
        criticalAlertsCount: critical,
        warningAlertsCount: warning,
        activeAlerts: alerts.filter(a => a.status === 'Active').length
      };

      data.details = alerts.slice(-25).map(a => ({
        metric: a.metricType,
        value: a.currentValue,
        threshold: a.threshold,
        severity: a.severity,
        status: a.status,
        timestamp: a.createdAt
      }));
    } else {
      // Performance report default
      const resources = await CloudResource.findAll({ where: { status: 'running' } });
      data.summary = {
        runningVMs: resources.filter(r => r.resource_type === 'EC2').length,
        activeContainers: 0,
        activeVolumes: 0
      };
      data.details = resources.map(r => ({
        name: r.resource_name,
        type: r.resource_type,
        provider: 'AWS',
        spec: r.instance_type,
        cost: 0
      }));
    }

    return res.status(200).json({ success: true, report: data });
  } catch (error) {
    console.error('Generate report error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error generating report contents' });
  }
};

// @desc    Export data to CSV/Text formats
// @route   GET /api/reports/export
// @access  Private
export const exportReportFile = async (req, res) => {
  const { type = 'cost', format = 'csv' } = req.query;

  try {
    let filename = `report_${type}_${Date.now()}`;
    let csvContent = '';

    if (type === 'cost') {
      filename += '.csv';
      const billing = await BillingReport.findAll({ limit: 50 });
      csvContent = 'Date,Amount\n';
      billing.forEach(b => {
        csvContent += `"${b.date}",${b.monthly_cost}\n`;
      });
    } else if (type === 'optimization') {
      filename += '.csv';
      const recs = await Recommendation.findAll({});
      csvContent = 'Recommendation,Reason,Savings\n';
      recs.forEach(r => {
        csvContent += `"${r.recommendation}","${r.reason}",${r.estimated_savings}\n`;
      });
    } else {
      filename += '.csv';
      const resources = await CloudResource.findAll({});
      csvContent = 'Resource Name,Type,Region,Instance Type,Status\n';
      resources.forEach(r => {
        csvContent += `"${r.resource_name}","${r.resource_type}","${r.region}","${r.instance_type}","${r.status}"\n`;
      });
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    return res.status(200).send(csvContent);
  } catch (error) {
    console.error('Export report error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error exporting report file' });
  }
};
