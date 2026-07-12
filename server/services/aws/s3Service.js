import { S3Client, ListBucketsCommand } from "@aws-sdk/client-s3";
import { getAwsConfig } from "../../config/aws.js";
import { getCached, setCache } from "./cache.js";

/**
 * Fetch a list of S3 buckets.
 * @param {Object} awsAccount 
 * @returns {Promise<Array>} List of buckets
 */
export async function getBuckets(awsAccount) {
  const cacheKey = `s3-buckets-${awsAccount._id}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const config = getAwsConfig(awsAccount);
    const client = new S3Client(config);
    const command = new ListBucketsCommand({});
    const response = await client.send(command);
    
    const buckets = [];
    if (response.Buckets) {
      for (const bucket of response.Buckets) {
        buckets.push({
          name: bucket.Name,
          creationDate: bucket.CreationDate
        });
      }
    }
    setCache(cacheKey, buckets);
    return buckets;
  } catch (error) {
    console.error("Error fetching S3 buckets:", error);
    return [];
  }
}
