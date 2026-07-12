import { Op } from 'sequelize';
import CloudResource from '../models/CloudResource.js';
import CloudMetric from '../models/CloudMetric.js';
import Recommendation from '../models/Recommendation.js';

// @desc    Get resources with search, filtering, and pagination
// @route   GET /api/resources
// @access  Private
export const getResources = async (req, res) => {
  try {
    const dbResources = await CloudResource.findAll();
    
    let resources = dbResources.map(r => ({
      _id: r.resource_id,
      name: r.resource_name || r.resource_id,
      provider: 'AWS',
      type: r.resource_type === 'EC2' ? 'Compute' : r.resource_type === 'RDS' ? 'Database' : r.resource_type === 'S3' ? 'Storage' : r.resource_type,
      status: r.status === 'running' || r.status === 'available' || r.status === 'Available' ? 'Running' : 'Stopped',
      region: r.region,
      instanceType: r.instance_type,
      availabilityZone: r.availability_zone,
      launchTime: r.launch_time,
      publicIp: r.public_ip,
      privateIp: r.private_ip
    }));

    const { search, status, type } = req.query;
    if (search) resources = resources.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
    if (status) resources = resources.filter(r => r.status === status);
    if (type) resources = resources.filter(r => r.type === type);

    return res.status(200).json({
      success: true,
      resources,
      pagination: {
        total: resources.length,
        page: 1,
        limit: resources.length,
        pages: 1
      }
    });
  } catch (error) {
    console.error('Fetch resources error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching resources' });
  }
};

// @desc    Get details for a single resource (with telemetry history, suggestions, alerts)
// @route   GET /api/resources/:id
// @access  Private
export const getResourceDetails = async (req, res) => {
  try {
    const resource = await CloudResource.findOne({ where: { resource_id: req.params.id } });
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Get metrics
    const metrics = await CloudMetric.findAll({
      where: { resource_id: resource.resource_id },
      order: [['updated_at', 'DESC']],
      limit: 30
    });

    // Get active recommendations
    const recommendations = await Recommendation.findAll({
      where: { resource_id: resource.resource_id }
    });

    return res.status(200).json({
      success: true,
      resource,
      metrics: metrics.reverse(),
      recommendations,
      alerts: []
    });
  } catch (error) {
    console.error('Fetch resource details error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching resource details' });
  }
};

// @desc    Create a new Cloud Resource
// @route   POST /api/resources
// @access  Private (Admin / Engineer)
export const createResource = async (req, res) => {
  return res.status(403).json({ success: false, message: 'Resources are synced from AWS automatically.' });
};

// @desc    Update a Cloud Resource
// @route   PUT /api/resources/:id
// @access  Private (Admin / Engineer)
export const updateResource = async (req, res) => {
  return res.status(403).json({ success: false, message: 'Resources are synced from AWS automatically.' });
};

// @desc    Delete a Cloud Resource
// @route   DELETE /api/resources/:id
// @access  Private (Admin only)
export const deleteResource = async (req, res) => {
  return res.status(403).json({ success: false, message: 'Resources are synced from AWS automatically.' });
};
