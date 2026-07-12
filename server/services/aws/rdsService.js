import { RDSClient, DescribeDBInstancesCommand } from "@aws-sdk/client-rds";
import { getAwsConfig } from "../../config/aws.js";
import { getCached, setCache } from "./cache.js";

/**
 * Fetch a list of RDS database instances.
 * @param {Object} awsAccount 
 * @returns {Promise<Array>} List of databases
 */
export async function getDatabases(awsAccount) {
  const cacheKey = `rds-dbs-${awsAccount._id}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const config = getAwsConfig(awsAccount);
    const client = new RDSClient(config);
    const command = new DescribeDBInstancesCommand({});
    const response = await client.send(command);
    
    const databases = [];
    if (response.DBInstances) {
      for (const db of response.DBInstances) {
        databases.push({
          id: db.DBInstanceIdentifier,
          name: db.DBName || db.DBInstanceIdentifier,
          status: db.DBInstanceStatus,
          engine: db.Engine,
          class: db.DBInstanceClass,
          region: config.region || 'us-east-1'
        });
      }
    }
    setCache(cacheKey, databases);
    return databases;
  } catch (error) {
    console.error("Error fetching RDS databases:", error);
    return [];
  }
}
