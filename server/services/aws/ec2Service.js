import { EC2Client, DescribeInstancesCommand } from "@aws-sdk/client-ec2";
import { getAwsConfig } from "../../config/aws.js";
import { getCached, setCache } from "./cache.js";

/**
 * Fetch a list of EC2 instances with id, name, type, state, region.
 * @param {Object} awsAccount 
 * @returns {Promise<Array>} List of instances
 */
export async function getInstances(awsAccount) {
  const cacheKey = `ec2-instances-${awsAccount._id}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const config = getAwsConfig(awsAccount);
    const client = new EC2Client(config);
    const command = new DescribeInstancesCommand({});
    const response = await client.send(command);
    
    const instances = [];
    if (response.Reservations) {
      for (const reservation of response.Reservations) {
        if (reservation.Instances) {
          for (const inst of reservation.Instances) {
            const nameTag = inst.Tags ? inst.Tags.find(tag => tag.Key === 'Name') : null;
            const name = nameTag ? nameTag.Value : (inst.InstanceId || 'Unnamed');
            
            instances.push({
              id: inst.InstanceId,
              name: name,
              type: inst.InstanceType,
              state: inst.State ? inst.State.Name : 'unknown',
              region: config.region || 'us-east-1'
            });
          }
        }
      }
    }
    setCache(cacheKey, instances);
    return instances;
  } catch (error) {
    console.error("Error fetching EC2 instances:", error);
    return [];
  }
}

/**
 * Fetch a list of Elastic IPs (Addresses)
 * @param {Object} awsAccount 
 * @returns {Promise<Array>} List of addresses
 */
export async function getAddresses(awsAccount) {
  const cacheKey = `ec2-addresses-${awsAccount._id}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const config = getAwsConfig(awsAccount);
    const client = new EC2Client(config);
    const { DescribeAddressesCommand } = await import("@aws-sdk/client-ec2");
    const command = new DescribeAddressesCommand({});
    const response = await client.send(command);
    
    const addrs = response.Addresses ? response.Addresses.map(addr => ({
      publicIp: addr.PublicIp,
      allocationId: addr.AllocationId,
      associationId: addr.AssociationId,
      instanceId: addr.InstanceId,
    })) : [];
    
    setCache(cacheKey, addrs);
    return addrs;
  } catch (error) {
    console.error("Error fetching EIPs:", error);
    return [];
  }
}

