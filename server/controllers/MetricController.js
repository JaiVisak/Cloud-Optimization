import CloudMetric from '../models/CloudMetric.js';
import CloudResource from '../models/CloudResource.js';

// @desc    Get metrics for a specific resource
// @route   GET /api/metrics/:resourceId
// @access  Private
export const getResourceMetrics = async (req, res) => {
  const { limit = 50 } = req.query;

  try {
    const metrics = await CloudMetric.findAll({
      where: { resource_id: req.params.resourceId },
      order: [['updated_at', 'DESC']],
      limit: parseInt(limit)
    });

    return res.status(200).json({
      success: true,
      metrics: metrics.reverse()
    });
  } catch (error) {
    console.error('Fetch metrics error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching telemetry data' });
  }
};

// @desc    Get aggregate current metrics for dashboard (Average CPU, memory usages, etc.)
// @route   GET /api/metrics/aggregate
// @access  Private
export const getAggregateMetrics = async (req, res) => {
  try {
    const runningEC2s = await CloudResource.findAll({
      where: {
        resource_type: 'EC2',
        status: 'running'
      }
    });

    if (runningEC2s.length === 0) {
      return res.status(200).json({ success: true, aggregates: { avgCpu: 0, avgRam: null, avgStorage: null, totalCostPerHour: 0 } });
    }

    const runningIds = runningEC2s.map(r => r.resource_id);

    // Get latest metrics for these instances
    let totalCpu = 0;
    let cpuCount = 0;

    for (const id of runningIds) {
      const latestMetric = await CloudMetric.findOne({
        where: { resource_id: id },
        order: [['updated_at', 'DESC']]
      });

      if (latestMetric && latestMetric.cpu_utilization !== null) {
        totalCpu += latestMetric.cpu_utilization;
        cpuCount++;
      }
    }

    const avgCpu = cpuCount > 0 ? (totalCpu / cpuCount) : 0;
    
    // As per user request, do not fake RAM/Storage.
    // If we had them in DB, we'd average them. For now they are null.
    const avgRam = null;
    const avgStorage = null;
    
    // totalCostPerHour could be joined from BillingReport, but billing is daily.
    // Let's just return 0 or calculate from daily cost.
    const totalCostPerHour = 0; // We can get this from Billing summary if needed.

    return res.status(200).json({
      success: true,
      aggregates: {
        avgCpu: parseFloat(avgCpu.toFixed(1)),
        avgRam,
        avgStorage,
        totalCostPerHour
      }
    });
  } catch (error) {
    console.error('Fetch aggregates error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error calculating AWS telemetry aggregates' });
  }
};
