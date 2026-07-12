import { EC2Client, DescribeVolumesCommand } from "@aws-sdk/client-ec2";
import { getAwsConfig } from "../../config/aws.js";
import { getCached, setCache } from "./cache.js";

/**
 * Fetch a list of EBS volumes.
 * @param {Object} awsAccount 
 * @returns {Promise<Array>} List of volumes
 */
export async function getVolumes(awsAccount) {
  const cacheKey = `ebs-volumes-${awsAccount._id}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const config = getAwsConfig(awsAccount);
    const client = new EC2Client(config);
    const command = new DescribeVolumesCommand({});
    const response = await client.send(command);
    
    const volumes = [];
    if (response.Volumes) {
      for (const vol of response.Volumes) {
        volumes.push({
          id: vol.VolumeId,
          size: vol.Size,
          type: vol.VolumeType,
          state: vol.State,
          iops: vol.Iops
        });
      }
    }
    setCache(cacheKey, volumes);
    return volumes;
  } catch (error) {
    console.error("Error fetching EBS volumes:", error);
    return [];
  }
}
