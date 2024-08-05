import { proxyActivities } from '@temporalio/workflow';
import type * as activities from '../activities/hubspot';

export async function importDataFromHubSpot(details: any): Promise<any> {
  let resultData;
  const { retrieveDataFromHubSpot } = proxyActivities<typeof activities>({
    // RetryPolicy specifies how to automatically handle retries if an Activity fails.
    retry: {
      initialInterval: '1 second',
      maximumInterval: '1 minute',
      backoffCoefficient: 2,
      maximumAttempts: 500,
      nonRetryableErrorTypes: ['InvalidAccountError', 'InsufficientFundsError'],
    },
    startToCloseTimeout: '1 minute',
  });

  try {
    resultData = await retrieveDataFromHubSpot(details);
  } catch (err) {
    console.log('Error retrieving data from HubSpot: ', err);
  }
}
