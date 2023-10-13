/* eslint-disable no-console */
import {
  OpenSearchClient,
  DescribeDomainCommand,
} from '@aws-sdk/client-opensearch';
import {
  CloudFormationClient,
  ListStackResourcesCommand,
} from '@aws-sdk/client-cloudformation';
import { app } from '@decipad/backend-config';

const getStackName = () => {
  const url = new URL(app().urlBase);
  const firstPart = url.hostname.split('.')[0];
  if (firstPart === 'localhost' || firstPart === '127.0.0.1') {
    return undefined;
  }
  switch (firstPart) {
    case 'localhost':
    case '127.0.0.1':
      return undefined;
    case 'app':
      return 'DecipadBackendStagingAlpha';
    case 'dev':
      return 'DecipadBackendStaging';
    default:
      return `DecipadBackendStaging${firstPart}`;
  }
};

const getSearchResourceId = async (
  nextToken?: string
): Promise<string | undefined> => {
  const client = new CloudFormationClient();
  const input = {
    // ListStackResourcesInput
    StackName: getStackName(),
    NextToken: nextToken,
  };
  const command = new ListStackResourcesCommand(input);
  const response = await client.send(command);

  for (const resource of response.StackResourceSummaries ?? []) {
    if (resource.ResourceType === 'AWS::OpenSearchService::Domain') {
      return resource.PhysicalResourceId;
    }
  }

  if (response.NextToken) {
    return getSearchResourceId(response.NextToken);
  }
  return undefined;
};

const getSearchEndpointFromResource = async (resourceId: string) => {
  const client = new OpenSearchClient();
  const input = {
    // DescribeDomainRequest
    DomainName: resourceId,
  };
  const command = new DescribeDomainCommand(input);
  const response = await client.send(command);
  return response.DomainStatus?.Endpoint;
};

const internalGetSearchEndpoint = async () => {
  const searchResourceId = await getSearchResourceId();
  if (!searchResourceId) {
    throw new Error(`Could not find search resource id in stack`);
  }
  console.log(`OpenSearch physical resource id is ${searchResourceId}`);
  const endpoint = await getSearchEndpointFromResource(searchResourceId);
  if (!endpoint) {
    throw new Error(`Could not find search endpoint in ${searchResourceId}`);
  }
  console.log('OpenSearch endpoint:', endpoint);
  return `https://${endpoint}`;
};

let memoedSearchEndpoint: string | undefined;
export const getSearchEndpoint = async () => {
  if (memoedSearchEndpoint) {
    return memoedSearchEndpoint;
  }
  memoedSearchEndpoint = await internalGetSearchEndpoint();
  return memoedSearchEndpoint;
};
