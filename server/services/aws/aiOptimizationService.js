import { getInstances, getAddresses } from './ec2Service.js';
import { getCpuUtilization } from './cloudWatchService.js';
import { getVolumes } from './ebsService.js';
import { getBuckets } from './s3Service.js';
import Recommendation from '../../models/Recommendation.js';

export const runAiOptimization = async (userId, awsAccount) => {
  const newRecommendations = [];

  try {
    // 1. Analyze EC2 Instances for Rightsizing & Upgrades
    const instances = await getInstances(awsAccount);
    
    for (const instance of instances) {
      if (instance.state !== 'running') continue;

      const metrics = await getCpuUtilization(awsAccount, instance.id, 7); // Last 7 days
      
      if (metrics && metrics.length > 0) {
        // Find max and average CPU
        let maxCpu = 0;
        let sumAvgCpu = 0;
        
        for (const pt of metrics) {
          if (pt.Maximum > maxCpu) maxCpu = pt.Maximum;
          sumAvgCpu += pt.Average;
        }
        
        const avgCpu = sumAvgCpu / metrics.length;

        // Rule 1: Rightsizing (Underutilized)
        if (maxCpu < 15) {
          newRecommendations.push({
            userId,
            resourceId: instance.id, // Using raw instance ID instead of internal ID for now, can map later
            title: 'Rightsize EC2 Instance',
            description: `Instance ${instance.id} (${instance.type}) had a maximum CPU utilization of only ${maxCpu.toFixed(1)}% over the last 7 days. Consider downsizing to a smaller instance type.`,
            type: 'Rightsizing',
            priority: 'High',
            estimatedSavings: 45.00, // Placeholder calculation
            status: 'Pending',
            actionType: 'Modify',
            confidenceScore: 92
          });
        }
        
        // Rule 2: Performance Upgrade (Overutilized)
        if (avgCpu > 90) {
          newRecommendations.push({
            userId,
            resourceId: instance.id,
            title: 'Upgrade EC2 Instance',
            description: `Instance ${instance.id} (${instance.type}) averaged ${avgCpu.toFixed(1)}% CPU utilization over the last 7 days. Consider upgrading to prevent performance degradation.`,
            type: 'Upgrade',
            priority: 'Critical',
            estimatedSavings: 0,
            status: 'Pending',
            actionType: 'Modify',
            confidenceScore: 88
          });
        }
      }
    }

    // 2. Analyze EBS Volumes for Waste
    const volumes = await getVolumes(awsAccount);
    
    for (const vol of volumes) {
      // Rule 3: Unattached/Available EBS Volumes
      if (vol.state === 'available') {
        const costPerGb = 0.08; // gp3 rough estimate
        const savings = vol.size * costPerGb;

        newRecommendations.push({
          userId,
          resourceId: vol.id,
          title: 'Delete Unused EBS Volume',
          description: `Volume ${vol.id} (${vol.size}GB, ${vol.type}) is not attached to any EC2 instance.`,
          type: 'Deletion',
          priority: 'Medium',
          estimatedSavings: savings,
          status: 'Pending',
          actionType: 'Delete',
          confidenceScore: 98
        });
      }
    }

    // 3. Analyze Elastic IPs
    const eips = await getAddresses(awsAccount);
    for (const eip of eips) {
      if (!eip.associationId) {
        newRecommendations.push({
          userId,
          resourceId: eip.publicIp,
          title: 'Release Unused Elastic IP',
          description: `Elastic IP ${eip.publicIp} is allocated but not associated with any running instance, incurring hourly charges.`,
          type: 'Release',
          priority: 'Medium',
          estimatedSavings: 3.60, // approx $3.60/month per unused EIP
          status: 'Pending',
          actionType: 'Delete',
          confidenceScore: 99
        });
      }
    }

    // 4. Analyze S3 Buckets
    const buckets = await getBuckets(awsAccount);
    for (const bucket of buckets) {
      newRecommendations.push({
        userId,
        resourceId: bucket.name,
        title: 'Enable S3 Intelligent-Tiering',
        description: `Bucket ${bucket.name} could save on storage costs by transitioning infrequently accessed objects to Intelligent-Tiering.`,
        type: 'Rightsizing',
        priority: 'Low',
        estimatedSavings: 5.00,
        status: 'Pending',
        actionType: 'Modify',
        confidenceScore: 75
      });
    }

    // Clear old recommendations for this user and insert new ones
    await Recommendation.destroy({ where: { userId } });
    
    if (newRecommendations.length > 0) {
      await Recommendation.bulkCreate(newRecommendations);
    }

    return newRecommendations;

  } catch (error) {
    console.error('Error in AI Optimization Engine:', error);
    throw error;
  }
};
