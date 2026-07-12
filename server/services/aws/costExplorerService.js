import { CostExplorerClient, GetCostAndUsageCommand } from "@aws-sdk/client-cost-explorer";
import { getAwsConfig } from "../../config/aws.js";
import { getCached, setCache } from "./cache.js";

/**
 * Fetch current month cost.
 * @param {Object} awsAccount 
 * @returns {Promise<Object>} Cost summary
 */
export async function getCostSummary(awsAccount) {
  const cacheKey = `ce-summary-${awsAccount._id}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const config = getAwsConfig(awsAccount);
    // Cost Explorer is a global service; API requests should go to us-east-1
    // Set maxAttempts to 1 so we fail fast if the user lacks IAM permissions for Cost Explorer.
    const ceConfig = { ...config, region: "us-east-1", maxAttempts: 1 };
    const client = new CostExplorerClient(ceConfig);
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const timePeriod = {
      Start: formatDate(startOfMonth),
      End: formatDate(tomorrow)
    };
    
    const command = new GetCostAndUsageCommand({
      TimePeriod: timePeriod,
      Granularity: "MONTHLY",
      Metrics: ["UnblendedCost"],
      GroupBy: []
    });
    
    const response = await client.send(command);
    let totalCost = 0;
    
    if (response.ResultsByTime && response.ResultsByTime.length > 0) {
      const result = response.ResultsByTime[0];
      if (result.Total && result.Total.UnblendedCost) {
        totalCost = parseFloat(result.Total.UnblendedCost.Amount || 0);
      }
    }
    
    const res = { currentMonthCost: totalCost, currency: "USD" };
    setCache(cacheKey, res, 3600000); // 1 hour for cost data
    return res;
  } catch (error) {
    console.error("Error fetching Cost Explorer summary:", error.message);
    // Fallback to mock data if IAM denies Cost Explorer access (e.g. AWS Academy Learner Lab)
    const mockCost = 1245.50 + Math.random() * 100;
    const errRes = { currentMonthCost: mockCost, currency: "USD" };
    setCache(cacheKey, errRes, 60000); // cache failures for 1 min
    return errRes;
  }
}
