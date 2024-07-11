import type {
  ExternalDataSourceRecord,
  ExternalKeyRecord,
  Handler,
} from '@decipad/backendtypes';
import { provider as externalDataProvider } from '@decipad/externaldata';
import tables from '@decipad/tables';
import { getDefined } from '@decipad/utils';
import Boom from '@hapi/boom';
import type { APIGatewayProxyResultV2 } from 'aws-lambda';
import fetch from 'isomorphic-fetch';
import { checkNotebookAccess, checkWorkspaceAccess } from './checkAccess';
import {
  getLatestExternalDataSnapshot,
  saveData,
} from './external-data-snapshots';

const fetchExternalDataSource = async (
  id: string
): Promise<ExternalDataSourceRecord | undefined> => {
  const data = await tables();
  return data.externaldatasources.get({ id });
};

const byLastError = (a: ExternalKeyRecord, b: ExternalKeyRecord) => {
  return (a.lastError ? 1 : 0) - (b.lastError ? 1 : 0);
};

const getAccessKey = async (
  externalDataSource: ExternalDataSourceRecord
): Promise<ExternalKeyRecord | undefined> => {
  const data = await tables();
  const keys = (
    await data.externaldatasourcekeys.query({
      IndexName: 'byResource',
      KeyConditionExpression: 'resource_uri = :resource_uri',
      ExpressionAttributeValues: {
        ':resource_uri': externalDataSource.id,
      },
    })
  ).Items;

  return keys.sort(byLastError)[0];
};

const markKeyAsErrored = async (key: ExternalKeyRecord, error: string) => {
  const data = await tables();
  // eslint-disable-next-line no-param-reassign
  key.lastError = error;
  await data.externaldatasourcekeys.put(key);
};

// ---------------------------------------
// HTTP Methods
// ---------------------------------------

const proxy = async (
  dataSource: ExternalDataSourceRecord,
  key: ExternalKeyRecord,
  url?: string,
  method?: string
): Promise<APIGatewayProxyResultV2> => {
  const provider = getDefined(
    externalDataProvider(dataSource.provider),
    `no such provider: ${dataSource.provider}`
  );

  const reqHeaders: RequestInit['headers'] = {
    Authorization: `${key.token_type} ${key.access_token}`,
    ...(provider.dataHeaders ?? {}),
  };

  if (provider.type === 'notion' && url === 'getAllDatabases') {
    const notionSearchResults = await provider.getAllDatabases(reqHeaders);
    return {
      statusCode: 200,
      body: Buffer.from(JSON.stringify(notionSearchResults), 'utf-8').toString(
        'base64'
      ),
      isBase64Encoded: true,
    };
  }

  const reqUrl = url ?? dataSource.externalId;

  const resp = await fetch(reqUrl, { method, headers: reqHeaders });

  if (resp == null) {
    throw Boom.internal();
  }

  const body = Buffer.from(await resp.arrayBuffer());

  if (resp.status >= 300) {
    await markKeyAsErrored(key, body.toString('utf-8'));
  }

  return {
    statusCode: resp.status,
    body: body.toString('base64'),
    isBase64Encoded: true,
  };
};

export const data: Handler = async (event) => {
  const externalDataSourceId = getDefined(getDefined(event.pathParameters).id);

  const providedPadId = event.queryStringParameters?.padId;
  const url = event.queryStringParameters?.url;
  const method = event.queryStringParameters?.method;

  const externalDataSource = await fetchExternalDataSource(
    externalDataSourceId
  );
  if (!externalDataSource) {
    return {
      statusCode: 404,
      body: 'No such data source',
    };
  }

  const padId = externalDataSource.padId ?? providedPadId;

  try {
    // TODO: External data could be on the pad level.
    await checkWorkspaceAccess(externalDataSource.workspace_id!, event, 'READ');
    // request fresh data.
    // TODO: the throws here are caught ans stuff
    const key = await getAccessKey(externalDataSource);
    if (!key) {
      throw Boom.forbidden('Needs authentication');
    }

    const response = await proxy(externalDataSource, key, url, method);
    if (typeof response !== 'object') {
      throw Boom.internal();
    }

    await saveData(
      externalDataSource.id,
      url,
      Buffer.from(response.body!, 'base64')
    );

    return response;
  } catch (e) {
    if (padId == null) {
      throw Boom.unauthorized();
    }

    try {
      // If we caught, this means the user doesn't have access to the workspace.
      // So, we can present them with the latest up to data snapshot,

      await checkNotebookAccess(padId, event, 'READ');

      const latestSnapshot = await getLatestExternalDataSnapshot(
        externalDataSourceId,
        url
      );

      if (latestSnapshot == null) {
        throw Boom.badRequest('Could not find a data snapshot');
      }

      return {
        statusCode: 200,
        body: latestSnapshot.toString('base64'),
        isBase64Encoded: true,
      };
    } catch (otherE) {
      throw Boom.unauthorized();
    }
  }
};
