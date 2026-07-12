import CloudResource from '../models/CloudResource.js';
import CloudMetric from '../models/CloudMetric.js';
import Recommendation from '../models/Recommendation.js';
import ActivityLog from '../models/ActivityLog.js';
import axios from 'axios';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Helper: fallback node-based optimization heuristics if FastAPI is offline
const fallbackOptimize = (resource, cpuHistory, ramHistory) => {
  const avgCpu = cpuHistory.reduce((a, b) => a + b, 0) / cpuHistory.length;
  const avgRam = ramHistory.reduce((a, b) => a + b, 0) / ramHistory.length;
  const monthlyCost = resource.costPerHour * 730;

  let category = 'Right-sizing';
  let impact = 'Low';
  let recommendedSpec = resource.instanceType;
  let estimatedSavings = 0;
  let details = 'Resource performance is optimized.';

  if (resource.type === 'VM') {
    if (avgCpu < 5 && avgRam < 10) {
      category = 'Idle Detection';
      impact = 'High';
      recommendedSpec = 'Terminate / Stop';
      estimatedSavings = monthlyCost;
      details = `Average CPU (${avgCpu.toFixed(1)}%) and RAM (${avgRam.toFixed(1)}%) are extremely low. Recommend terminating resource.`;
    } else if (avgCpu < 15 && avgRam < 30) {
      category = 'Right-sizing';
      impact = 'Medium';
      recommendedSpec = resource.provider === 'AWS' ? 't3.micro' : resource.provider === 'Azure' ? 'Standard_B1s' : 'f1-micro';
      estimatedSavings = monthlyCost * 0.5;
      details = `Average CPU is ${avgCpu.toFixed(1)}% and RAM is ${avgRam.toFixed(1)}%. Resource is under-utilized. Recommend downsizing specs.`;
    } else if (avgCpu > 80 || avgRam > 85) {
      category = 'Right-sizing';
      impact = 'High';
      recommendedSpec = resource.provider === 'AWS' ? 't3.xlarge' : resource.provider === 'Azure' ? 'Standard_D4s_v5' : 'e2-standard-4';
      estimatedSavings = -monthlyCost * 0.4; // upgrade costs more
      details = `Average CPU usage is ${avgCpu.toFixed(1)}% and RAM is ${avgRam.toFixed(1)}%. High risk of bottleneck. Recommend upgrading specs.`;
    }
  } else if (resource.type === 'Container') {
    if (avgCpu < 10 && avgRam < 20) {
      category = 'Right-sizing';
      impact = 'Medium';
      recommendedSpec = '0.25 vCPU / 0.5 GB RAM';
      estimatedSavings = monthlyCost * 0.4;
      details = 'Low container resource consumption. Shrink container specs limits.';
    }
  }

  return {
    resourceId: resource._id,
    category,
    impact,
    currentSpec: resource.instanceType,
    recommendedSpec,
    estimatedSavings: Math.max(0, parseFloat(estimatedSavings.toFixed(2))),
    details
  };
};

// @desc    Get all active recommendations
// @route   GET /api/ai/recommendations
// @access  Private
export const getRecommendations = async (req, res) => {
  try {
    const recommendations = await Recommendation.findAll({
      include: [{ model: CloudResource, as: 'resource' }],
      order: [['createdAt', 'DESC']]
    });

    const formattedRecommendations = recommendations.map(rec => {
      const plain = rec.get({ plain: true });
      if (plain.resource) {
        plain.resourceId = plain.resource;
        delete plain.resource;
      }
      return plain;
    });
      
    return res.status(200).json({ success: true, recommendations: formattedRecommendations });
  } catch (error) {
    console.error('Fetch recommendations error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching recommendations' });
  }
};

// @desc    Trigger AI analysis for recommendations (Now handled by background sync)
// @route   POST /api/ai/optimize
// @access  Private
export const triggerOptimization = async (req, res) => {
  try {
    const recommendations = await Recommendation.findAll();
    return res.status(200).json({
      success: true,
      message: `AWS analysis is now continuously updated by background sync. Current recommendations loaded.`,
      recommendations
    });
  } catch (error) {
    console.error('Trigger optimization error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error retrieving optimization data' });
  }
};

// @desc    Accept or Reject recommendation
// @route   PUT /api/ai/recommendations/:id
// @access  Private (Admin / Engineer)
export const updateRecommendation = async (req, res) => {
  const { status } = req.body; // 'Accepted' or 'Rejected'

  if (!['Accepted', 'Rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be Accepted or Rejected' });
  }

  try {
    const rec = await Recommendation.findByPk(req.params.id);
    if (!rec) {
      return res.status(404).json({ success: false, message: 'Recommendation not found' });
    }

    if (rec.status !== 'Pending') {
      return res.status(400).json({ success: false, message: `Recommendation is already ${rec.status}` });
    }

    rec.status = status;
    await rec.save();

    const resource = await CloudResource.findByPk(rec.resourceId);
    if (resource) {
      if (status === 'Accepted') {
        if (rec.recommendedSpec === 'Terminate / Stop') {
          resource.status = 'Stopped';
          resource.costPerHour = 0;
        } else {
          resource.instanceType = rec.recommendedSpec;
          // Dynamically adjust price based on spec change
          if (rec.recommendedSpec.includes('micro') || rec.recommendedSpec.includes('nano')) {
            resource.costPerHour = parseFloat((resource.costPerHour * 0.5).toFixed(3));
          } else if (rec.recommendedSpec.includes('xlarge')) {
            resource.costPerHour = parseFloat((resource.costPerHour * 1.8).toFixed(3));
          } else if (rec.recommendedSpec.includes('large')) {
            resource.costPerHour = parseFloat((resource.costPerHour * 1.4).toFixed(3));
          }
        }
        await resource.save();
      }

      // Log decision
      await ActivityLog.create({
        userId: req.user._id,
        userName: req.user.name,
        action: `Recommendation ${status}`,
        details: `${status} resizing optimization for "${resource.name}" (Action target spec: ${rec.recommendedSpec})`,
        ipAddress: req.ip
      });
    }

    return res.status(200).json({
      success: true,
      message: `Recommendation successfully ${status.toLowerCase()}`,
      recommendation: rec
    });
  } catch (error) {
    console.error('Update recommendation error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating recommendation' });
  }
};

// @desc    Get Forecast Predictons (queries FastAPI `/predict` or uses regression in node)
// @route   POST /api/ai/forecast
// @access  Private
export const getForecast = async (req, res) => {
  const { history, days = 30 } = req.body;

  if (!history || history.length === 0) {
    return res.status(400).json({ success: false, message: 'Historical series required' });
  }

  try {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/predict`, {
        history,
        days_to_predict: days
      }, { timeout: 3000 });

      return res.status(200).json({ success: true, ...response.data });
    } catch (err) {
      // Node fallback simple regression
      console.warn(`FastAPI service offline. Running local regression.`);
      const n = history.length;
      let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
      for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += history[i];
        sumXY += i * history[i];
        sumXX += i * i;
      }
      
      const slope = n > 1 ? (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX) : 0;
      const intercept = (sumY - slope * sumX) / n;

      const predictions = [];
      for (let i = n; i < n + days; i++) {
        predictions.push(Math.max(0, parseFloat((slope * i + intercept).toFixed(2))));
      }

      return res.status(200).json({
        success: true,
        predictions,
        slope,
        forecast_period_days: days
      });
    }
  } catch (error) {
    console.error('Forecast error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error calculating forecasts' });
  }
};
