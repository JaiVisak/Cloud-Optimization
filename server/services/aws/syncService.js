import { getInstances } from './ec2Service.js';
import CloudResource from '../../models/CloudResource.js';

export const syncAwsResourcesToDb = async (userId, awsAccount) => {
  try {
    const instances = await getInstances(awsAccount);
    
    for (const instance of instances) {
      const existing = await CloudResource.findOne({ where: { name: instance.id } }); // Using InstanceId as Name
      
      const costPerHour = instance.type.includes('micro') ? 0.01 : instance.type.includes('medium') ? 0.04 : 0.10; // rough mock estimation

      if (existing) {
        existing.status = instance.state === 'running' ? 'Running' : 'Stopped';
        existing.instanceType = instance.type;
        existing.region = awsAccount.defaultRegion;
        await existing.save();
      } else {
        await CloudResource.create({
          name: instance.id, // Using the AWS Instance ID as the name
          provider: 'AWS',
          type: 'VM',
          status: instance.state === 'running' ? 'Running' : 'Stopped',
          region: awsAccount.defaultRegion,
          instanceType: instance.type,
          costPerHour,
          specifications: { cpu: 2, ram: 4 }, // We can fetch real specs later
          department: 'Engineering',
          owner: 'AWS Account'
        });
      }
    }
    console.log(`Successfully synced ${instances.length} EC2 instances to database.`);
  } catch (error) {
    console.error('Error syncing AWS resources:', error);
  }
};
