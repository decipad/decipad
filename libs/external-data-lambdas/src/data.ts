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
import { checkNotebookOrWorkspaceAccess } from './checkAccess';
import { s3 as s3Config } from '@decipad/backend-config';
import { nanoid } from 'nanoid';
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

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

/**
 * Save the data from requesting an external data.
 *
 * Whilst checking for n-number of previously saved items, so we
 * don't create a tone of stuff on S3.
 */
async function saveData(
  externalDataId: string,
  snapshot: Buffer
): Promise<void> {
  const { buckets, ...config } = s3Config();

  const data = await tables();
  const s3 = new S3Client(config);

  const snapshotCreationTime = Date.now();
  const externalDataSnapshotId = nanoid();
  const externalDataS3Key = `${externalDataSnapshotId}_${snapshotCreationTime}`;

  const command = new PutObjectCommand({
    Bucket: buckets.externalDataSnapshots,
    Key: externalDataS3Key,

    Body: snapshot,
  });

  await s3.send(command);

  await data.externaldatasnapshots.put({
    id: externalDataSnapshotId,
    external_data_id: externalDataId,
    resource_uri: externalDataS3Key,
    createdAt: snapshotCreationTime,
  });
}

async function getDataFromS3(key: string): Promise<Buffer> {
  const { buckets, ...config } = s3Config();
  const s3 = new S3Client(config);

  const command = new GetObjectCommand({
    Bucket: buckets.externalDataSnapshots,
    Key: key,
  });

  const { Body } = await s3.send(command);

  if (Body == null) {
    throw Boom.badRequest('Could not find snapshot of the data.');
  }

  return Buffer.from(await Body.transformToByteArray());
}

async function getLatestExternalDataSnapshot(
  externalDataId: string
): Promise<Buffer | undefined> {
  const data = await tables();
  const { Items: externalDataSnapshots } =
    await data.externaldatasnapshots.query({
      IndexName: 'byExternalData',
      KeyConditionExpression: 'external_data_id = :external_data_id',
      ExpressionAttributeValues: {
        ':external_data_id': externalDataId,
      },
    });

  externalDataSnapshots.sort((a, b) => b.createdAt! - a.createdAt!);

  console.log(externalDataSnapshots);

  const latestSource = externalDataSnapshots.at(0);

  // We couldn't find any snapshot from this external data.
  // This can mean it never got saved, or got cleaned up.
  if (latestSource == null) {
    return undefined;
  }

  return getDataFromS3(latestSource.resource_uri);
}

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
  } else {
    await saveData(dataSource.id, body);
  }

  return {
    statusCode: resp.status,
    body: body.toString('base64'),
    isBase64Encoded: true,
  };
};

export const data: Handler = async (event) => {
  const externalDataSourceId = getDefined(getDefined(event.pathParameters).id);

  const externalDataSource = await fetchExternalDataSource(
    externalDataSourceId
  );
  if (!externalDataSource) {
    return {
      statusCode: 404,
      body: 'No such data source',
    };
  }

  try {
    await checkNotebookOrWorkspaceAccess({
      workspaceId: externalDataSource.workspace_id,
      notebookId: externalDataSource.padId,
      event,
    });
  } catch (e) {
    // If we caught, this means the user doesn't have access to the resource.
    // So, we can present them with the latest up to data snapshot,
    // But the logic needs to be better here. We don't actually want to give this
    // to random fucking people.
    // TODO: fix this shit.

    const latestSnapshot = await getLatestExternalDataSnapshot(
      externalDataSourceId
    );

    if (latestSnapshot == null) {
      throw Boom.badRequest('Could not find a data snapshot');
    }

    return {
      statusCode: 200,
      body: latestSnapshot.toString('base64'),
      isBase64Encoded: true,
    };
  }

  const key = await getAccessKey(externalDataSource);
  if (!key) {
    throw Boom.forbidden('Needs authentication');
  }

  const url = event.queryStringParameters?.url;
  const method = event.queryStringParameters?.method;

  return proxy(externalDataSource, key, url, method);
};
